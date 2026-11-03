const members = [
  {
    name: 'Timothy Ibitoye',
    username: 'timothyibit',
    role: 'owner',
    avatar: { src: '/assets/aistudio/timothy_photo_66d453d4.jpg' }
  },
  {
    name: 'T-J Tech Support',
    username: 'support_lead',
    role: 'member',
    avatar: { src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=192' }
  },
  {
    name: 'Samuel O.',
    username: 'samuel_eng',
    role: 'member',
    avatar: { src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=192' }
  },
  {
    name: 'Miriam K.',
    username: 'miriam_ops',
    role: 'member',
    avatar: { src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=192' }
  }
]

export default eventHandler(async () => {
  return members
})
