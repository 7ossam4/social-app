import bcrypt from "bcrypt";
import * as userRepo from "../../repositories/user.repo.js";
import { signToken } from "../../utils/auth.js";
import { badInput, unauthenticated } from "../../utils/errors.js";
import { assertEmail, assertText } from "../../utils/validate.js";
import type { ResolverModule } from "./types.js";

interface SignupInput { name: string; email: string; password: string }
interface LoginInput { email: string; password: string }

const resolvers: ResolverModule = {
  Mutation: {
    signup: async (_: unknown, { input }: { input: SignupInput }) => {
      const name = assertText(input.name, "name", { min: 2, max: 50 });
      const email = assertEmail(input.email);
      const password = assertText(input.password, "password", { min: 6, max: 100 });

      if (await userRepo.findByEmail(email)) throw badInput("Email already exists.");

      const user = await userRepo.create({ name, email, password: bcrypt.hashSync(password, 10) });
      return { token: signToken(user.id), user };
    },

    login: async (_: unknown, { input }: { input: LoginInput }) => {
      const user = await userRepo.findByEmail(assertEmail(input.email));
      if (!user || !bcrypt.compareSync(input.password || "", user.password)) {
        throw unauthenticated("Invalid email or password");
      }
      return { token: signToken(user.id), user };
    },
  },
};

export default resolvers;
