import type { FastifyRequest, FastifyReply } from "fastify";
import type { SupabaseClient } from "@supabase/supabase-js";
import { hash } from "bcrypt";
import { pwnedPassword } from "hibp";
import type { Database, TablesInsert } from "../../types/database.types.js";
import type { SucessResponse, ErrorResponse, RegisterData } from "../../types/response.js";
import { type RegisterInput } from "../../utils/validateData.js";
import getLocationUser from "../../services/locationService.js";
import generateCode from "../../utils/generateCode.js";
import sendEmailToUser from "../../services/emailService.js";
import getEmailTemplate from "../../utils/emailTemplate.js";

const registerController = async (
  request: FastifyRequest<{Body: RegisterInput}>, 
  reply: FastifyReply<{Reply: SucessResponse<RegisterData> | ErrorResponse}>, 
  supabase: SupabaseClient<Database>) => {

  const {full_name, gender, date_birth, email, password} = request.body;

  const ipUser =  request.ip ?? "";
  const location = await getLocationUser(ipUser);

  const { city, region, country, loc } = location;
  const verification_code = String(generateCode());

  try {
    const wasLeaked = await pwnedPassword(password);

    if (wasLeaked > 0) {
      return reply.status(400).send({
        message:
          "A senha informada foi encontrada em vazamentos de dados. Por favor, escolha uma senha diferente.",
        error: true,
        technicalError: false,
        field: "password"
      });
    }

    const password_hash = await hash(password, 10);

    const { data: existingUser, error: findError } = await supabase
      .from("profiles")
      .select("id")
      .eq("email", email)
      .single();

    if (existingUser) {
      return reply.status(400).send({
        message: "E-mail já cadastrado!",
        error: true,
        technicalError: false,
        field: "email"
      });
    }

    if (findError && findError.code !== "PGRST116") {
      throw findError;
    }

    const { data: pending, error: pendingErr } = await supabase
      .from("unverified_profiles")
      .select("id")
      .eq("email", email)
      .maybeSingle();
    
    if (pendingErr) {
      console.error("Erro ao checar unverified_profiles:", pendingErr);
      return reply.status(500).send({
        message: "Erro interno ao verificar registro pendente.",
        error: true,
        technicalError: false,
      });
    };
    
    if (pending) {
      return reply.status(400).send({
        message:
          "Já existe um registro pendente para esse e-mail. Verifique seu e-mail ou tente novamente mais tarde.",
        error: true,
        technicalError: false,
      });
    }

    const username = full_name.split(" ")[0] || "Usuário";
    const emailTemplate = await getEmailTemplate(
      username,
      verification_code,
      city,
      region
    );

    const { data, error } = await supabase
      .from("unverified_profiles")
      .insert({
          full_name: full_name,
          username: username,
          gender: gender,
          date_birth: date_birth,
          email: email,
          password_hash: password_hash,
          verification_code: verification_code,
          ipUser: ipUser,
          city: city,
          region: region,
          country: country,
          loc: loc,
          verified: false,
        })
      .select("id")
      .single();

    if (error) {
      throw error;
    }

    await sendEmailToUser({
      from: `KingTech <${process.env.SMTP_USER}>`,
      to: email,
      subject: "Código de confirmação",
      text: `Olá ${username}, agradecemos por se cadastrar na nossa loja. Para ter acesso a sua conta, você precisa verificar seu e-mail com esse código de verificação que enviamos para você. Digite esse código na página de cadastro: ${verification_code}
            
            📍 Localização do pedido de registro:
            - Cidade: ${city}
            - Estado: ${region}
    
            ⚠️ Atenção: 
            - Não compartilhe este código. 
            - Nunca pediremos códigos por e-mail ou telefone.
            - Se você não solicitou este registro, ignore esta mensagem.`,
      html: emailTemplate,
    });

    reply.setCookie("user_id", data.id, {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      path: "/",
      maxAge: 45 * 60,
    });

    return reply.status(200).send({
      message: "Aguarde..., Você receberá um e-mail com o código de confirmação",
      error: false,
      technicalError: false,
    });
  } catch (error) {
    console.error("Erro ao registrar usuário: ", error);
    return reply.status(500).send({
      message: "Erro interno no servidor.",
      error: false,
      technicalError: false,
    });
  }
};

export default registerController;
