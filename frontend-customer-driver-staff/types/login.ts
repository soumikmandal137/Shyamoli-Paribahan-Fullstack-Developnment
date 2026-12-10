export type LoginErrors = Partial<Record<keyof LoginForm, string>>;

export type LoginForm = {
  email: string;
  password: string;
};
export type DoctorForm = {
  first_name: string;
  last_name: string;
  email: string;
  address: string;
  password: string;
  confirm_password: string;
};