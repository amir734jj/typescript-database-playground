export interface AuthenticatedUser {
    id: string;
    name: string;
    age: number | null;
    email: string;
    roles?: Array<{ name: string }>;
}
