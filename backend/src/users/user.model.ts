export class UserModel {
    id: number;
    firstname: string;
    lastname: string;
    email: string;
    role: string;
    // fjerner deletedAt da modellen er det api'en sender ud
}
