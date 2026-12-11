import { parseEnvironment } from "@app/config/environment";

export const getEnvironment = () => parseEnvironment(process.env);
