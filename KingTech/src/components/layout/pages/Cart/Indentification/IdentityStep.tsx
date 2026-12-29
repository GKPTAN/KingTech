/* eslint-disable no-unused-vars */
import React, { useEffect, useMemo, useState } from "react";

import { useAuth } from "@/context/useAuth";

import type { User } from "@/types/User/userData";

import "@/style/components/layout/pages/Cart/IdentityBuy.css";

interface IdentityBuyProps {
  onNameChange?: (fullName: string) => void;
}

interface BuyerIdentityData {
  fullName: string;
  email: string;
}

const asRecord = (value: unknown): Record<string, unknown> | undefined => {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  return value as Record<string, unknown>;
};

const getString = (
  record: Record<string, unknown> | undefined,
  keys: string[],
): string => {
  if (!record) {
    return "";
  }

  for (const key of keys) {
    const value = record[key];

    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }

  return "";
};

const getBuyerIdentityData = (user: User | null): BuyerIdentityData => {
  const raw = asRecord(user?.raw);
  const metadata = asRecord(raw?.user_metadata);

  const fullName =
    getString(metadata, ["full_name", "name", "username"]) || user?.name || "";

  const email =
    user?.email || getString(metadata, ["email"]) || getString(raw, ["email"]);

  return {
    fullName,
    email,
  };
};

const IdentityBuy = ({ onNameChange }: IdentityBuyProps) => {
  const { user } = useAuth();

  const registeredIdentity = useMemo(() => getBuyerIdentityData(user), [user]);

  const [fullName, setFullName] = useState(registeredIdentity.fullName);

  useEffect(() => {
    setFullName(registeredIdentity.fullName);
  }, [registeredIdentity.fullName]);

  const handleFullNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    setFullName(value);
    onNameChange?.(value);
  };

  const displayValue = (value: string) => value || "Não informado";

  return (
    <section className="identity-buy" aria-label="Identificação do comprador">
      <div className="identity-buy-header">
        <h2>Dados do comprador</h2>
        <p>
          Confira seus dados. Somente o nome completo pode ser alterado nesta
          etapa.
        </p>
      </div>

      <div className="identity-buy-fields">
        <label className="identity-buy-field identity-buy-field-editable">
          <span>Nome completo</span>
          <input
            type="text"
            name="buyer_full_name"
            value={fullName}
            onChange={handleFullNameChange}
            placeholder="Informe seu nome completo"
            autoComplete="name"
            required
          />
        </label>

        <label className="identity-buy-field">
          <span>E-mail</span>
          <input
            type="email"
            name="buyer_email"
            value={displayValue(registeredIdentity.email)}
            readOnly
            aria-readonly="true"
            autoComplete="email"
          />
        </label>
      </div>
    </section>
  );
};

export default IdentityBuy;
