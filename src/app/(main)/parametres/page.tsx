import { MdLogout, MdSettings } from "react-icons/md";
import { logout } from "@/action/auth";

export default function Settings() {
  return (
    <div className="flex flex-col items-start gap-6">
      <h3 className="flex items-center gap-3 text-3xl font-bold">
        <MdSettings aria-hidden />
        Paramètres
      </h3>
      <form action={logout}>
        <button
          type="submit"
          className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-white/15 bg-white/5 px-5 py-2.5 font-title transition-colors hover:border-red-400/50 hover:bg-red-400/10 hover:text-red-400"
        >
          <MdLogout aria-hidden className="text-xl" />
          Se déconnecter
        </button>
      </form>
    </div>
  );
}
