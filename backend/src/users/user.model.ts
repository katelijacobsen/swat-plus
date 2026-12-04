export class UserModel {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
    role: string;
    deletedAt?: Date | null;
}
