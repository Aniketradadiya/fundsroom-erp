import { User } from '../models';

export const findUserByEmail = async (email: string) => {
  return await User.findOne({ where: { email: email.toLowerCase().trim() } });
};

export const findUserById = async (id: number) => {
  return await User.findByPk(id, {
    attributes: ['id', 'name', 'email', 'role', ['created_at', 'created_at']]
  });
};

export const getAllUsers = async () => {
  return await User.findAll({
    attributes: ['id', 'name', 'email', 'role', ['created_at', 'created_at']],
    order: [['id', 'ASC']]
  });
};

export const createUser = async (userData: {
  name: string;
  email: string;
  password: string;
  role: 'Admin' | 'Sales' | 'Warehouse' | 'Accounts';
}) => {
  return await User.create({
    name: userData.name,
    email: userData.email.toLowerCase().trim(),
    password: userData.password,
    role: userData.role
  });
};

export default {
  findUserByEmail,
  findUserById,
  getAllUsers,
  createUser
};
