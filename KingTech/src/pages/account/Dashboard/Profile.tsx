import { useState } from "react";

import Button from "@/components/layout/Button";
import CustomInput from "@/components/layout/form/CustomInput";
import Form from "@/components/Form";

import "@/style/pages/auth/Dashboard/Profile.css";
import "@/style/responsive/pages/auth/Dashboard/Profile.responsive.css";

type ChangeMode = "email" | "password";

const Profile = () => {
  const [changeMode, setChangeMode] = useState<ChangeMode | null>(null);

  const handleChangeSubmit = async () => ({
    error: false,
    technicalError: false,
    message: "Solicitação recebida com sucesso.",
  });

  return (
    <div className="profile">
      <section className="profile_data">
        <h2>DADOS DO PERFIL</h2>

        <div className="data_change">
          <Button
            type="button"
            nameAction="Alterar E-mail"
            onClick={() => setChangeMode("email")}
          />
          <Button
            type="button"
            nameAction="Alterar Senha"
            onClick={() => setChangeMode("password")}
          />
        </div>
        
        {changeMode && (
          <div className="change-form">
            <h3>
              {changeMode === "email" ? "Alterar e-mail" : "Alterar senha"}
            </h3>

            <Form
              onSubmit={handleChangeSubmit}
              classname="profile-change-form"
              buttonAction={
                changeMode === "email" ? "Solicitar alteração" : "Alterar senha"
              }
              disabled={false}
            >
              {changeMode === "email" ? (
                <CustomInput
                  errorZod={undefined}
                  type="email"
                  name="email"
                  placeholder="Novo e-mail"
                  autoComplete="email"
                  required
                />
              ) : (
                <CustomInput
                  errorZod={undefined}
                  type="password"
                  name="newPassword"
                  placeholder="Nova senha"
                  autoComplete="new-password"
                  required
                />
              )}

              <Button
                type="button"
                nameAction="Cancelar"
                onClick={() => setChangeMode(null)}
              />
            </Form>
          </div>
        )}

        <div className="data_account">
          <input type="text" placeholder="Nome Completo" />
          <input type="text" placeholder="E-mail" />
          <input type="text" placeholder="Data de Nascimento" />
          <Button type="button" nameAction="Salvar Alterações" />
        </div>
      </section>
      <section className="address_profile">
        <h2>ENDEREÇOS</h2>
      </section>
    </div>
  );
};

export default Profile;