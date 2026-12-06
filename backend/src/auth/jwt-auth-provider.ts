import {UserEntity} from "../users/user.entity.js";
import {Injectable} from "@nestjs/common";
import {AuthenticationRegistry, JwtBearerProvider, type JwtClaims} from "@nestjs/authentication";
import {InjectRepository} from "@nestjs/typeorm";
import {Repository} from "typeorm";

// Vi fortæller pakken hvad for en type brugeren er
// Vi vil ikke refresh vores tokens.

declare module '@nestjs/authentication'{

    interface AuthenticationTypes {
        user: UserEntity;
        refreshTokens: false;
    }
}

@Injectable()
export class JwtAuthProvider extends
    JwtBearerProvider<UserEntity> {
    constructor(@InjectRepository(UserEntity) private readonly usersRepository: Repository<UserEntity>, registry: AuthenticationRegistry) {
        super();
        registry.registerProvider(this);
    }

    validate({sub}: JwtClaims) {
        return sub ? this.usersRepository.findOneBy({id: Number(sub) }) : null;
    }
}