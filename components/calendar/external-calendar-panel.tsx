import { Bell, CalendarPlus, Mail, MessageCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";

export function ExternalCalendarPanel() {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5 text-blue-700" />
            <h3 className="text-lg font-semibold">外部連携の土台</h3>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            OAuth連携前でも、Googleカレンダー追加リンクとICSダウンロードで手動登録できます。
          </p>
        </div>
        <Badge tone="blue">Phase 6</Badge>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <IntegrationState icon={CalendarPlus} label="Googleカレンダー" status="追加リンクで利用可能" />
        <IntegrationState icon={Mail} label="メール通知" status="将来拡張" />
        <IntegrationState icon={MessageCircle} label="LINE通知" status="将来拡張" />
      </div>

      <div className="mt-4 rounded-md bg-slate-50 p-4">
        <div className="flex items-center gap-2 font-medium">
          <Bell className="h-4 w-4 text-blue-700" />
          通知設定の方針
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          MVPではアプリ内リマインドを使います。メール/LINE/Google OAuthは、秘密情報と外部サービス設定が必要になった段階で追加します。
        </p>
      </div>
    </section>
  );
}

function IntegrationState({
  icon: Icon,
  label,
  status,
}: {
  icon: typeof CalendarPlus;
  label: string;
  status: string;
}) {
  return (
    <div className="rounded-md border bg-white p-4">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-blue-700" />
        <p className="font-medium">{label}</p>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">{status}</p>
    </div>
  );
}
