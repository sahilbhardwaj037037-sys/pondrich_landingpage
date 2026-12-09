import type { Access, PayloadRequest } from 'payload'

export const isAdmin = (user: PayloadRequest['user']) => user?.collection === 'users'
export const adminOnly: Access = ({ req }) => isAdmin(req.user)
