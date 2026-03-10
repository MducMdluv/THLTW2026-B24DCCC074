import React, { useEffect, useState } from "react";
import { initOneSignal } from "@/services/base/api";
import { currentRole, oneSignalClient, oneSignalRole } from "@/utils/ip";
import { useAuth } from "react-oidc-context";
import OneSignal from "react-onesignal";

type Props = {
  children: React.ReactNode;
};

const OneSignalBounder: React.FC<Props> = (props) => {
  const auth = useAuth();
  const [oneSignalId, setOneSignalId] = useState<string | null>(null);

  const getUserIdOnesignal = async () => {
    if (typeof window === "undefined") return;
    if (window.location.hostname === "localhost") return;

    if (oneSignalClient) {
      await OneSignal.init({
        appId: oneSignalClient,
      });

      const id = await OneSignal.getUserId();
      setOneSignalId(id ?? null);
    }
  };

  useEffect(() => {
    if (oneSignalRole.valueOf() === currentRole.valueOf()) {
      getUserIdOnesignal();
    }
  }, []);

  useEffect(() => {
    if (oneSignalId && auth.user?.access_token) {
      try {
        initOneSignal({ playerId: oneSignalId });
      } catch (er) {
        console.log(er);
      }
    }
  }, [oneSignalId, auth.user?.access_token]);

  return <>{props.children}</>;
};

export default OneSignalBounder;