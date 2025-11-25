interface CreateUserCommand {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  phoneNumber: string;
  isConfirmed: boolean;
  emailRequired:boolean;

}
