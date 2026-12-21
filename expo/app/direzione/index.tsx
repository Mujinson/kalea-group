import { router } from "expo-router";
import { RefreshControl, SectionList, View } from "react-native";

import { IconButton, LoadProblem, QuietNote, ScreenTitle, SectionTitle, SkeletonRows, useTabScreenStyle } from "@/components/kalea/screen";
import { isStage, StageDots, STAGE_STATUS } from "@/components/kalea/stages";
import { useNow } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { getDirectionToday, type GetDirectionTodayOutput } from "@/lib/api.gen";
import { formatClock, formatHM, formatLongDate, formatShortDate, initials } from "@/lib/format";
import { useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Member = GetDirectionTodayOutput["team"][number];
type Site = GetDirectionTodayOutput["sites"][number];
type Row = { kind: "member"; member: Member } | { kind: "site"; site: Site };

const working = (m: Member) => m.lastEvent === "arrive_site" || m.lastEvent === "pause_end";

/** Ore in cantiere fino a questo momento: il periodo ancora aperto conta fino ad adesso. */
function liveSiteMinutes(member: Member, now: Date): number {
  if (!working(member) || !member.lastEventAt) return member.siteMinutes;
  return member.siteMinutes + Math.max(0, Math.floor((now.getTime() - new Date(member.lastEventAt).getTime()) / 60_000));
}

function MemberRow({ member, first, now }: { member: Member; first: boolean; now: Date }) {
  const status = isStage(member.lastEvent) ? STAGE_STATUS[member.lastEvent] : member.lastEvent ? "Ha timbrato" : "Non ha ancora timbrato";
  return (
    <View className={first ? "flex-row items-center gap-item py-item" : "flex-row items-center gap-item border-t-hairline border-border py-item"}>
      <View className={working(member) ? "h-[44px] w-[44px] items-center justify-center rounded-full bg-console" : "h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary"}>
        <Text className={working(member) ? "text-[15px] font-semibold text-tan" : "text-[15px] font-semibold text-foreground"}>{initials(member.name)}</Text>
      </View>
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{member.name}</Text>
        <Text className="text-[15px] leading-[20px] text-muted-foreground">
          {member.lastEventAt ? `${status} dalle ${formatClock(member.lastEventAt)}` : status}
        </Text>
        {member.siteTitle ? <Text className="text-[13px] leading-[18px] text-muted-foreground">{member.siteTitle}</Text> : null}
        {member.outOfSite ? <Text className="text-[13px] font-semibold leading-[18px] text-warn">Timbrato fuori cantiere</Text> : null}
      </View>
      <View className="items-end gap-stack">
        <Text className="text-[17px] font-semibold text-foreground" style={{ fontVariant: ["tabular-nums"] }}>
          {formatHM(liveSiteMinutes(member, now))}
        </Text>
        <StageDots done={member.done} />
      </View>
    </View>
  );
}

function SiteRow({ site, first }: { site: Site; first: boolean }) {
  const period = site.start ? (site.end && site.end !== site.start ? `${formatShortDate(site.start)} – ${formatShortDate(site.end)}` : formatShortDate(site.start)) : "Date da definire";
  return (
    <View className={first ? "flex-row items-center gap-item py-item" : "flex-row items-center gap-item border-t-hairline border-border py-item"}>
      <View className="flex-1 gap-inline">
        <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{site.title}</Text>
        {site.place ? <Text className="text-[15px] leading-[20px] text-muted-foreground">{site.place}</Text> : null}
      </View>
      <View className="items-end gap-inline">
        <Text className={site.running ? "text-[15px] font-semibold text-primary" : "text-[15px] text-muted-foreground"}>{site.phase}</Text>
        <Text className="text-[13px] text-muted-foreground">{period}</Text>
      </View>
    </View>
  );
}

function Count({ value, label }: { value: number; label: string }) {
  return (
    <View className="flex-1">
      <Text className="text-[34px] font-light leading-[41px] text-console-foreground" style={{ fontVariant: ["tabular-nums"] }}>
        {value}
      </Text>
      <Text className="text-[13px] text-console-muted">{label}</Text>
    </View>
  );
}

// La giornata vista dalla direzione: chi è al lavoro adesso e dove.
export default function Oggi() {
  const c = useThemeColors();
  const screen = useTabScreenStyle();
  const { data, error, loading, refreshing, reload, refresh } = useLoad(getDirectionToday, "la giornata");
  const now = useNow("minute");

  const team = data?.team ?? [];
  const sections: { title: string; data: Row[] }[] = data
    ? [
        { title: "Squadra", data: team.map((member) => ({ kind: "member" as const, member })) },
        { title: "Cantieri aperti", data: data.sites.map((site) => ({ kind: "site" as const, site })) },
      ]
    : [];

  return (
    <SectionList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={screen}
      stickySectionHeadersEnabled={false}
      sections={sections}
      keyExtractor={(row) => (row.kind === "member" ? row.member.workerId : row.site.id)}
      renderItem={({ item, index }) => (item.kind === "member" ? <MemberRow member={item.member} first={index === 0} now={now} /> : <SiteRow site={item.site} first={index === 0} />)}
      renderSectionHeader={({ section }) => <SectionTitle count={section.data.length}>{section.title}</SectionTitle>}
      renderSectionFooter={({ section }) =>
        section.data.length === 0 ? (
          <QuietNote>{section.title === "Squadra" ? "Nessun operaio in elenco: aggiungili dal CRM." : "Nessun cantiere in corso o programmato."}</QuietNote>
        ) : null
      }
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={c.mutedForeground} />}
      ListHeaderComponent={
        <View>
          <ScreenTitle
            title="Oggi"
            detail={formatLongDate(now)}
            action={<IconButton icon="person.circle" label="Profilo e uscita" onPress={() => router.push("/account")} />}
          />
          {data ? (
            <View className="flex-row gap-inset rounded-hero bg-console p-margin">
              <Count value={team.filter(working).length} label="In cantiere" />
              <Count value={team.filter((m) => m.lastEvent === "pause_start").length} label="In pausa" />
              <Count value={team.filter((m) => m.lastEvent === "start_home" || m.lastEvent === "leave_site").length} label="In viaggio" />
              <Count value={team.filter((m) => !m.lastEvent).length} label="Da timbrare" />
            </View>
          ) : loading ? (
            <SkeletonRows rows={4} />
          ) : error ? (
            <LoadProblem message={error} onRetry={reload} />
          ) : null}
        </View>
      }
    />
  );
}
