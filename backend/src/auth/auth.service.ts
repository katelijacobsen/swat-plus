import {Injectable, UnauthorizedException} from "@nestjs/common";
import {InjectRepository} from "@nestjs/typeorm";
import {UserEntity} from "../users/user.entity.js";
import {Repository} from "typeorm";
import {PasswordHasher, TokenService} from "@nestjs/authentication";


@Injectable()
export class AuthService{
    constructor(
        @InjectRepository(UserEntity)
        private readonly usersRepository: Repository<UserEntity>,
        private readonly passwordHarder: PasswordHasher,
        private readonly tokenService: TokenService
    ) {}

    //Login function
    async signIn(email: string, password: string){
        const user = await this.usersRepository
            .createQueryBuilder('user')
            .addSelect('user.hashedPassword')
            .where('lower(user.email) = lower(:email)', {email})
            .getOne();

        const valid = await this.passwordHarder.verify(password, user?.hashedPassword);
        // Samme output fordi vi ikke skal give for mange oplysninger ud hvorfor det er forkert
        if(!valid){
            throw new UnauthorizedException('Invalid sign in')
        }
        if(!user){
            throw new UnauthorizedException('Invalid sign in')
        }

        return this.tokenService.issue(String(user.id), { method: 'password'});
    }
}