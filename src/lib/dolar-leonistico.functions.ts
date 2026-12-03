import { createServerFn } from "@tanstack/react-start";
import { readDolarLeonistico } from "./dolar-leonistico.server";

export const getDolarLeonistico = createServerFn({ method: "GET" }).handler(async () => readDolarLeonistico());
