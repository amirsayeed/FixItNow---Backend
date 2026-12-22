export type RegistrableRole = "CUSTOMER" | "TECHNICIAN";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  role: RegistrableRole;
}

export interface LoginInput {
    email: string;
    password: string;
}