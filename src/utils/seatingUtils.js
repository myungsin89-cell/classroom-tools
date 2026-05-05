export const generateEmptyGrid = (rows, cols, pairSize = 2) => {
  const grid = []
  for (let r = 0; r < rows; r++) {
    const row = []
    for (let c = 0; c < cols; c++) {
      row.push({
        row: r, col: c,
        studentId: null,
        genderPreference: null,
        isGap: ((c + 1) % pairSize === 0 && (c + 1) < cols)
      })
    }
    grid.push(row)
  }
  return grid
}

const shuffle = (array) => {
  const a = [...array]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// 학생이 해당 좌석에 앉을 수 있는지 확인
const canSit = (student, seat, useFemaleSeats) => {
  if (!useFemaleSeats) return true
  if (seat.genderPreference === '여') return student.gender === '여'
  if (seat.genderPreference === '남') return student.gender === '남'
  return true // null = 자동(누구나)
}

export const assignSeatsRandomly = (students, grid, constraints, useFemaleSeats) => {
  const { avoidances = [], frontPreference = [], pairs = [] } = constraints

  const getStudentAt = (g, r, c) => {
    if (r < 0 || r >= g.length || c < 0 || c >= g[0].length) return null
    return g[r][c].studentId
  }

  const verifyAvoidances = (g) => {
    for (let r = 0; r < g.length; r++) {
      for (let c = 0; c < g[r].length; c++) {
        const s1 = g[r][c].studentId
        if (!s1) continue
        for (const n of [{ r, c: c + 1 }, { r, c: c - 1 }, { r: r + 1, c }, { r: r - 1, c }]) {
          const s2 = getStudentAt(g, n.r, n.c)
          if (!s2) continue
          if (avoidances.some(gr => gr.studentIds.includes(s1) && gr.studentIds.includes(s2))) return false
        }
      }
    }
    return true
  }

  let bestGrid = null

  for (let attempt = 0; attempt < 200; attempt++) {
    let rg = JSON.parse(JSON.stringify(grid))
    rg.forEach(row => row.forEach(seat => { seat.studentId = null }))

    const gs = (r, c) => rg[r][c]

    // 좌석 분류
    const femaleSeats = [], maleSeats = [], autoSeats = [], frontSeats = []
    rg.forEach((row, r) => row.forEach((seat, c) => {
      if (seat.genderPreference === 'blocked') return
      const ref = { r, c }
      if (useFemaleSeats) {
        if (seat.genderPreference === '여') femaleSeats.push(ref)
        else if (seat.genderPreference === '남') maleSeats.push(ref)
        else autoSeats.push(ref)
      } else {
        autoSeats.push(ref)
      }
      if (r <= 1) frontSeats.push(ref)
    }))

    const allAvailable = [...femaleSeats, ...maleSeats, ...autoSeats]

    // 짝꿍 배치용 인접 좌석 탐색
    const findAdj = (r, c, n, pool) => {
      const seats = []
      for (let i = 0; i < n; i++) {
        const cc = c + i
        if (!pool.find(s => s.r === r && s.c === cc)) return null
        const seat = gs(r, cc)
        if (seat.studentId) return null
        seats.push({ r, c: cc })
        if (i < n - 1 && seat.isGap) return null
      }
      return seats
    }

    let unplaced = shuffle([...students])

    // ── 1단계: 필수 짝꿍 배치 ──────────────────────────────
    pairs.forEach(group => {
      const groupStudents = unplaced.filter(s => group.studentIds.includes(s.id))
      if (groupStudents.length < 2) return
      // 여학생을 앞쪽 자리에 배치하기 위해 정렬
      const sorted = [...groupStudents].sort((a, b) => (a.gender === '여' ? -1 : 1))
      const pool = shuffle([...allAvailable])
      for (const seat of pool) {
        if (gs(seat.r, seat.c).studentId) continue
        const adj = findAdj(seat.r, seat.c, sorted.length, pool)
        if (!adj) continue
        let ok = true
        for (let i = 0; i < adj.length; i++) {
          if (!canSit(sorted[i], gs(adj[i].r, adj[i].c), useFemaleSeats)) { ok = false; break }
        }
        if (!ok) continue
        adj.forEach((sp, idx) => { gs(sp.r, sp.c).studentId = sorted[idx].id })
        unplaced = unplaced.filter(s => !group.studentIds.includes(s.id))
        break
      }
    })

    // ── 2단계: 앞자리 선호 학생 배치 ──────────────────────
    shuffle(unplaced.filter(s => frontPreference.includes(s.id))).forEach(student => {
      const available = shuffle(frontSeats.filter(s => !gs(s.r, s.c).studentId))
      for (const seat of available) {
        if (!canSit(student, gs(seat.r, seat.c), useFemaleSeats)) continue
        gs(seat.r, seat.c).studentId = student.id
        unplaced = unplaced.filter(s => s.id !== student.id)
        break
      }
    })

    // ── 3단계: 여학생 → 여학생 전용석 배치 (랜덤) ────────
    if (useFemaleSeats) {
      shuffle(unplaced.filter(s => s.gender === '여')).forEach(student => {
        const available = shuffle(femaleSeats.filter(s => !gs(s.r, s.c).studentId))
        if (available.length > 0) {
          gs(available[0].r, available[0].c).studentId = student.id
          unplaced = unplaced.filter(s => s.id !== student.id)
        }
      })

      // ── 4단계: 남학생 → 남학생 전용석 배치 (랜덤) ────────
      shuffle(unplaced.filter(s => s.gender === '남')).forEach(student => {
        const available = shuffle(maleSeats.filter(s => !gs(s.r, s.c).studentId))
        if (available.length > 0) {
          gs(available[0].r, available[0].c).studentId = student.id
          unplaced = unplaced.filter(s => s.id !== student.id)
        }
      })
    }

    // ── 5단계: 남은 학생 → 자동배정석(null) 배치 ──────────
    // 성별 전용석에 못 들어간 학생 + 제약 없는 학생 모두 처리
    shuffle(unplaced).forEach(student => {
      const available = shuffle(autoSeats.filter(s => !gs(s.r, s.c).studentId))
      for (const seat of available) {
        gs(seat.r, seat.c).studentId = student.id
        unplaced = unplaced.filter(s => s.id !== student.id)
        break
      }
    })

    // ── 6단계: 그래도 못 앉은 학생 → 아무 빈 자리 ──────────
    // (전용석 수 > 해당 성별 학생 수인 경우 빈 전용석에 배치)
    shuffle(unplaced).forEach(student => {
      const available = shuffle(allAvailable.filter(s => !gs(s.r, s.c).studentId))
      if (available.length > 0) {
        gs(available[0].r, available[0].c).studentId = student.id
        unplaced = unplaced.filter(s => s.id !== student.id)
      }
    })

    if (verifyAvoidances(rg)) return rg
    bestGrid = rg
  }
  return bestGrid
}
