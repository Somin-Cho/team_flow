/* Project + person scoped growth. No DOM, percentages, or comment-count points. */
(function (root) {
  const rewards = [
    { id: 'hat', praiseId: 'praise', name: '결실의 월계관', story: '함께 완성한 결과를 기념하는 황금 월계관', palette: 'gold', area: '과업 기여', dims: ['d1'], reason: '동료들이 팀 과업 기여와 칭찬왕 칭호를 인정해 결실의 월계관을 받았어요.' },
    { id: 'scarf', praiseId: 'mood', name: '이음빛 망토', story: '두 고리가 연결되어 함께 두르는 협력의 망토', palette: 'lilac', area: '소통·협력', dims: ['d2'], reason: '동료들이 소통·협력과 분위기 메이커 칭호를 인정해 이음빛 망토를 받았어요.' },
    { id: 'star', praiseId: 'snack', name: '약속지기 가방', story: '체크 노트와 시계로 약속을 챙기는 탐험 가방', palette: 'amber', area: '일정·성실', dims: ['d3'], reason: '동료들이 일정 관리와 간식 요정 칭호를 인정해 약속지기 가방을 받았어요.' },
    { id: 'belt', praiseId: 'care', name: '책임의 황금 벨트', story: '흔들리지 않고 결과물 기준을 지키는 수호 허리띠', palette: 'amber', area: '품질·책임', dims: ['d4'], reason: '동료들이 품질 책임감과 배려왕 칭호를 인정해 책임의 황금 벨트를 받았어요.' },
    { id: 'staff', praiseId: 'fixer', name: '지혜의 별빛 지팡이', story: '배운 지식으로 문제를 풀고 팀을 돕는 빛나는 지팡이', palette: 'lilac', area: '지식·역량', dims: ['d5'], reason: '동료들이 지식·역량과 든든한 해결사 칭호를 인정해 지혜의 별빛 지팡이를 받았어요.' },
    { id: 'cloud', praiseId: 'smile', name: '동행의 근두운', story: '모든 영역에서 고르게 빛나 팀과 함께 날아오르는 구름', palette: 'gold', area: '균형 성장', dims: ['d1', 'd2', 'd3', 'd4', 'd5'], reason: '동료들이 전 영역 고른 기여와 웃음 담당 칭호를 인정해 동행의 근두운을 받았어요.' },
  ];
  const reasons = {
    1: '새 프로젝트의 시작이에요. 내 미션을 정하고 첫 결과물을 팀원에게 보여 주세요.',
    2: '첫 미션을 끝내고 팀원에게 확인받아서 아기 용으로 부화했어요!',
    3: '중간 동료평가를 내고 팀원 작업을 확인해 줘서 어린 용으로 자랐어요!',
    4: '내 미션을 모두 확인받고, 최종 결과물과 최종 동료평가까지 마쳐서 물결 용이 됐어요!'
  };
  function profile(state, pid, name) {
    state.growthProfiles ||= {};
    // Array records avoid treating user-entered names as object prototype keys.
    state.growthProfiles[pid] ||= [];
    let p = state.growthProfiles[pid].find(x => x.name === name);
    if (!p) {
      p = { name, role: '', agreedAt: null, missionIds: [], level: 1, floSeen: 1,
        floName: '플로', named: false, hungry: false, deco: { on: true, worn: '' },
        evaluation: {}, drafts: {}, helps: 0, helpedTasks: [], coaching: false,
        rewards: {}, history: [] };
      state.growthProfiles[pid].push(p);
    }
    return p;
  }
  function team(state, pid) {
    state.growthTeams ||= {};
    return state.growthTeams[pid] ||= { finalArtifact: null, closedAt: null };
  }
  function evidence(t) { return !!(t && String(t.evidence || '').trim().length > 0); }
  function confirmed(t, roster) {
    return (evidence(t) || ((t.explicitCheck || t.confirmedByVisit) && t.completedAt)) && t.status === '확인 완료' && !!t.confirmedAt &&
      t.confirmedBy !== t.owner && roster.includes(t.confirmedBy);
  }
  function status(state, pid, name, roster) {
    const p = profile(state, pid, name), tm = team(state, pid);
    const ids = [...new Set(p.missionIds)];
    const missions = ids.map(id => state.tasks.find(t => t.id === id && t.project === pid && t.owner === name));
    const done = missions.filter(t => confirmed(t, roster)).length;
    // 역할은 선택 사항이에요. 미션 1개 이상과 기한만 있으면 시작할 수 있어요.
    const agreement = !!p.agreedAt && ids.length >= 1 && missions.every(t => t && t.due);
    // Structured feedback is recorded once per task. Plain comments never grant growth.
    const feedback = state.tasks.filter(t => t.project === pid && t.owner !== name && evidence(t) &&
      roster.includes(t.owner) && (t.growthFeedback || []).some(f => f.author === name &&
        String(f.text || '').trim().length > 0)).length;
    const peerConfirmed = state.tasks.filter(t => t.project === pid && t.owner !== name &&
      roster.includes(t.owner) && t.confirmedBy === name && confirmed(t, roster)).length;
    const evaluationComplete = phase => {
      const submission = p.evaluation[phase], others = [...new Set(roster)].filter(n => n !== name);
      return !!submission && !submission.quick && others.length > 0 && others.every(n => {
        const v = submission.responses?.[n];
        return !!v && ['d1','d2','d3','d4','d5'].every(k => v[k] === 'na' ||
          (Number(v[k]) >= 1 && Number(v[k]) <= 5)) && !!String(v.feedback || '').trim();
      });
    };
    const midEval = evaluationComplete('중간'), finalEval = evaluationComplete('최종');
    const checks = [
      { level: 2, label: '내 미션 1개 이상 정하기', done: agreement, action: 'plan' },
      { level: 2, label: '미션 1개 끝내고 팀원에게 확인받기', done: done >= 1, count: Math.min(done, 1) + '/1', action: 'mission' },
      { level: 3, label: '중간 동료평가 내기', done: midEval, action: 'mid-evaluation' },
      { level: 3, label: '팀원 작업 1개 확인해 주기', done: peerConfirmed >= 1, count: Math.min(peerConfirmed, 1) + '/1', action: 'peer-confirm' },
      { level: 4, label: '내 미션 모두 확인받기', done: agreement && done === ids.length, count: done + '/' + ids.length, action: 'mission' },
      { level: 4, label: '팀 최종 결과물 올리기', done: !!tm.finalArtifact, action: 'final' },
      { level: 4, label: '최종 동료평가 내기', done: !!finalEval, action: 'evaluation' },
    ];
    let earned = 1;
    for (let l = 2; l <= 4; l++) {
      if (checks.filter(c => c.level <= l).every(c => c.done)) earned = l;
      else break;
    }
    return { level: Math.max(p.level || 1, earned), earned, checks, missions: missions.filter(Boolean), done, feedback, peerConfirmed, midEval, finalEval };
  }
  function eligibility(state, pid, name, roster) {
    const uniqueRoster = [...new Set(roster)];
    const reviewers = uniqueRoster.filter(n => n !== name);
    const needed = uniqueRoster.length >= 4 ? 2 : 1;
    return rewards.map(r => {
      const matched = reviewers.filter(reviewer => {
        const submission = profile(state, pid, reviewer).evaluation['최종'];
        if (!submission || submission.quick) return false;
        return String(submission.responses?.[name]?.praise || '').split(',').filter(Boolean).includes(r.praiseId);
      });
      const totalCount = matched.length;
      return {
        ...r,
        needed,
        totalCount,
        eligible: totalCount >= needed,
        pending: `기말(최종) 동료평가에서 팀원 ${needed}명 이상이 선택하면 바로 지급돼요 (${totalCount}/${needed}명)`
      };
    });
  }
  const api = { profile, team, status, eligibility, rewards, reasons, evidence, confirmed };
  root.FlowGrowth = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : window);
