export function buildSkillTree(tracks, lessonsByTrack, completed = {}) {
  return (Array.isArray(tracks) ? tracks : []).map((track) => {
    const lessons = Array.isArray(lessonsByTrack?.[track.id]) ? lessonsByTrack[track.id] : [];
    const nodes = lessons.map((lesson, index) => {
      const done = Boolean(completed?.[lesson.id]);
      const unlocked = index === 0 || Boolean(completed?.[lessons[index - 1]?.id]);
      return {
        id: lesson.id,
        title: lesson.title,
        stage: lesson.stage || lesson.level || "Core skills",
        index,
        status: done ? "completed" : unlocked ? "available" : "locked"
      };
    });
    const stages = [];
    for (const node of nodes) {
      let stage = stages.find((item) => item.title === node.stage);
      if (!stage) {
        stage = { title: node.stage, nodes: [] };
        stages.push(stage);
      }
      stage.nodes.push(node);
    }
    const completedCount = nodes.filter((node) => node.status === "completed").length;
    return {
      ...track,
      nodes,
      stages,
      completedCount,
      totalCount: nodes.length,
      progress: nodes.length ? Math.round((completedCount / nodes.length) * 100) : 0
    };
  });
}

export function getSkillNodeStatus(lessons, completed, index) {
  if (!Array.isArray(lessons) || !Number.isInteger(index) || index < 0 || index >= lessons.length) return "missing";
  if (completed?.[lessons[index].id]) return "completed";
  return index === 0 || Boolean(completed?.[lessons[index - 1]?.id]) ? "available" : "locked";
}
