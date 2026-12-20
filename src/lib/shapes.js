// Pastel shape clusters (milestone 5, from the login screen's shapes). Each tab leads
// with its own pastel: [front shape, back shape, dot].
export const TAB_SHAPES = {
  today: ['var(--pink)', 'var(--mint)', 'var(--butter)'],
  tasks: ['var(--blue)', 'var(--lavender)', 'var(--pink)'],
  planner: ['var(--lavender)', 'var(--butter)', 'var(--blue)'],
  habits: ['var(--mint)', 'var(--pink)', 'var(--lavender)'],
  me: ['var(--butter)', 'var(--blue)', 'var(--pink)'],
};

export const shapesFor = (tab) => TAB_SHAPES[tab] || TAB_SHAPES.today;
