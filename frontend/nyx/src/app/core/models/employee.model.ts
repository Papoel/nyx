export interface Employee {
    id?: number;
    firstname: string;
    lastname: string;
    email: string;
    password: string;
    createdAt: Date;
    updatedAt: Date | null;
}
