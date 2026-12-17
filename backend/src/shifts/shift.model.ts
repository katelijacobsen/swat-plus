import type { ShiftStatus} from "./shift.entity.js";

export class ShiftTutorModel{
    id: number;
    firstname: string;
    lastname: string;
    competences: {id: number; title: string }[];
}

export class ShiftModel {
    id: number;
    status: ShiftStatus;
    starting_at: Date;
    ending_at: Date;
    room: string | null;
    tutors: ShiftTutorModel[];
}