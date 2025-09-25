export interface User {
  id: string;
  email: string;
  password: string;
  fullName: string;
  createdAt: string;
}

export interface UserProfile {
  userId: string;
  age: number;
  dateOfBirth: string;
  contact: string;
  address: string;
  city: string;
  country: string;
  occupation: string;
}