import { useMemo, useState } from "react"
import { Avatar, AvatarStatusDot } from "@astryxdesign/core/Avatar"
import { AvatarGroup } from "@astryxdesign/core/AvatarGroup"
import { Badge as AstryxBadge } from "@astryxdesign/core/Badge"
import { Button as AstryxButton } from "@astryxdesign/core/Button"
import { Card as AstryxCard } from "@astryxdesign/core/Card"
import { Divider as AstryxDivider } from "@astryxdesign/core/Divider"
import { Grid as AstryxGrid } from "@astryxdesign/core/Grid"
import { Heading as AstryxHeading } from "@astryxdesign/core/Heading"
import { HStack } from "@astryxdesign/core/HStack"
import {
  SegmentedControl,
  SegmentedControlItem,
} from "@astryxdesign/core/SegmentedControl"
import { SelectableCard } from "@astryxdesign/core/SelectableCard"
import { Text as AstryxText } from "@astryxdesign/core/Text"
import { Theme as AstryxTheme } from "@astryxdesign/core/theme"
import { Token as AstryxToken } from "@astryxdesign/core/Token"
import { VStack } from "@astryxdesign/core/VStack"
import { neutralTheme } from "@astryxdesign/theme-neutral"
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  CloudIcon,
  Code2Icon,
  ExternalLinkIcon,
  GraduationCapIcon,
  LayersIcon,
  MoonIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SunIcon,
  UsersIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { DataModeBadge } from "@/components/shared/StatusBadges"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { PROJECT_META, TEAM_MEMBERS } from "@/lib/team-data"
import type { DataMode } from "@/types/sipinjam"

interface TeamProfileSectionProps {
  standalone?: boolean
  dataMode?: DataMode
  onBackToAuth?: () => void
}

export function TeamProfileSection({
  standalone = false,
  dataMode = "demo",
  onBackToAuth,
}: TeamProfileSectionProps) {
  const { resolvedTheme, setTheme } = useTheme()
  const [filterCategory, setFilterCategory] = useState("all")
  const [selectedId, setSelectedId] = useState<string>(TEAM_MEMBERS[0].id)

  const filteredMembers = useMemo(() => {
    if (filterCategory === "all") return TEAM_MEMBERS
    return TEAM_MEMBERS.filter((m) => m.kategori === filterCategory)
  }, [filterCategory])

  const selectedMember =
    TEAM_MEMBERS.find((m) => m.id === selectedId) ?? TEAM_MEMBERS[0]

  const astryxMode = resolvedTheme === "dark" ? "dark" : "light"

  const body = (
    <AstryxTheme theme={neutralTheme} mode={astryxMode}>
      <VStack gap={6}>
        {/* Hero Team Showcase Banner (Astryx Card + AvatarGroup + Badges) */}
        <AstryxCard variant="blue" elevation="med" padding={6}>
          <VStack gap={5}>
            <HStack justify="between" align="start" wrap="wrap" gap={4}>
              <VStack gap={2} maxWidth={680}>
                <HStack gap={2} align="center" wrap="wrap">
                  <AstryxBadge
                    variant="blue"
                    label={`${PROJECT_META.groupName} • ${PROJECT_META.className}`}
                    icon={<UsersIcon className="size-3.5" aria-hidden="true" />}
                  />
                  <AstryxBadge
                    variant="success"
                    label="Aktif • Tugas 12 PaaS Vercel"
                    icon={<CloudIcon className="size-3.5" aria-hidden="true" />}
                  />
                </HStack>

                <AstryxHeading level={1} weight="bold">
                  Tim Pengembang {PROJECT_META.appName}
                </AstryxHeading>

                <AstryxText type="body" color="secondary" textWrap="pretty">
                  Empat mahasiswa {PROJECT_META.program},{" "}
                  {PROJECT_META.university} yang merancang, membangun, dan
                  men-deploy platform peminjaman ruang kampus untuk mata kuliah{" "}
                  {PROJECT_META.courseCode} {PROJECT_META.courseName} (Dosen:{" "}
                  {PROJECT_META.lecturer}).
                </AstryxText>
              </VStack>

              <HStack gap={2} align="center" wrap="wrap">
                <AstryxButton
                  label="Repository GitHub"
                  variant="secondary"
                  size="md"
                  href={PROJECT_META.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  icon={<Code2Icon className="size-4" aria-hidden="true" />}
                  endContent={
                    <ExternalLinkIcon className="size-3.5" aria-hidden="true" />
                  }
                />
                {standalone && onBackToAuth && (
                  <AstryxButton
                    label="Masuk ke Aplikasi"
                    variant="primary"
                    size="md"
                    onClick={onBackToAuth}
                    icon={
                      <ArrowLeftIcon className="size-4" aria-hidden="true" />
                    }
                  />
                )}
              </HStack>
            </HStack>

            <AstryxDivider variant="subtle" />

            <HStack justify="between" align="center" wrap="wrap" gap={4}>
              <HStack gap={3} align="center" wrap="wrap">
                <AvatarGroup size="lg">
                  {TEAM_MEMBERS.map((member) => (
                    <Avatar
                      key={member.id}
                      src={member.avatarSrc}
                      name={member.nama}
                      tooltip={`${member.nama} — ${member.divisi}`}
                      onClick={() => {
                        setFilterCategory("all")
                        setSelectedId(member.id)
                      }}
                      status={
                        <AvatarStatusDot
                          variant="success"
                          label={`${member.nama} aktif`}
                        />
                      }
                    />
                  ))}
                </AvatarGroup>
                <VStack gap={0.5}>
                  <AstryxText type="label" weight="semibold">
                    Klik avatar atau kartu anggota untuk melihat detail peran
                  </AstryxText>
                  <AstryxText type="supporting" color="secondary">
                    Seluruh anggota berkontribusi penuh pada kode, cloud, dan
                    analisis PaaS/IaaS.
                  </AstryxText>
                </VStack>
              </HStack>

              <HStack gap={2} wrap="wrap">
                <AstryxToken
                  label="React + Vite"
                  color="blue"
                  size="sm"
                  icon={<LayersIcon className="size-3" aria-hidden="true" />}
                />
                <AstryxToken
                  label="shadcn/ui + Astryx"
                  color="purple"
                  size="sm"
                  icon={<SparklesIcon className="size-3" aria-hidden="true" />}
                />
                <AstryxToken
                  label="Vercel PaaS"
                  color="teal"
                  size="sm"
                  icon={<CloudIcon className="size-3" aria-hidden="true" />}
                />
              </HStack>
            </HStack>
          </VStack>
        </AstryxCard>

        {/* Quick Institutional Highlights */}
        <AstryxGrid columns={{ minWidth: 210, max: 4 }} gap={4}>
          <AstryxCard variant="default" elevation="low" padding={4}>
            <HStack gap={3} align="center">
              <GraduationCapIcon
                className="size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <VStack gap={0.5}>
                <AstryxText type="supporting" color="secondary">
                  Institusi
                </AstryxText>
                <AstryxText type="label" weight="semibold">
                  Telkom University
                </AstryxText>
                <AstryxText type="supporting" color="secondary">
                  S1 Informatika • 2026
                </AstryxText>
              </VStack>
            </HStack>
          </AstryxCard>

          <AstryxCard variant="default" elevation="low" padding={4}>
            <HStack gap={3} align="center">
              <UsersIcon
                className="size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <VStack gap={0.5}>
                <AstryxText type="supporting" color="secondary">
                  Kelompok & Kelas
                </AstryxText>
                <AstryxText type="label" weight="semibold">
                  {PROJECT_META.groupName} ({PROJECT_META.className})
                </AstryxText>
                <AstryxText type="supporting" color="secondary">
                  4 Anggota • Dosen: {PROJECT_META.lecturer}
                </AstryxText>
              </VStack>
            </HStack>
          </AstryxCard>

          <AstryxCard variant="default" elevation="low" padding={4}>
            <HStack gap={3} align="center">
              <CloudIcon
                className="size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <VStack gap={0.5}>
                <AstryxText type="supporting" color="secondary">
                  Platform Deploy
                </AstryxText>
                <AstryxText type="label" weight="semibold">
                  Vercel Free PaaS
                </AstryxText>
                <AstryxText type="supporting" color="secondary">
                  HTTPS Otomatis + Build Logs
                </AstryxText>
              </VStack>
            </HStack>
          </AstryxCard>

          <AstryxCard variant="default" elevation="low" padding={4}>
            <HStack gap={3} align="center">
              <ShieldCheckIcon
                className="size-5 shrink-0 text-primary"
                aria-hidden="true"
              />
              <VStack gap={0.5}>
                <AstryxText type="supporting" color="secondary">
                  Arsitektur Aplikasi
                </AstryxText>
                <AstryxText type="label" weight="semibold">
                  Hybrid API + Demo
                </AstryxText>
                <AstryxText type="supporting" color="secondary">
                  Python REST + Vercel Live
                </AstryxText>
              </VStack>
            </HStack>
          </AstryxCard>
        </AstryxGrid>

        {/* Filter Bar using Astryx SegmentedControl */}
        <HStack justify="between" align="center" wrap="wrap" gap={3}>
          <VStack gap={0.5}>
            <AstryxHeading level={2} weight="semibold">
              Direktori Anggota ({filteredMembers.length})
            </AstryxHeading>
            <AstryxText type="supporting" color="secondary">
              Pilih kartu untuk menyorot rincian kontribusi dan keahlian tiap
              anggota.
            </AstryxText>
          </VStack>

          <div className="max-w-full overflow-x-auto pb-0.5">
            <SegmentedControl
              value={filterCategory}
              onChange={(val) => {
                setFilterCategory(val)
                const firstMatch =
                  val === "all"
                    ? TEAM_MEMBERS[0]
                    : TEAM_MEMBERS.find((m) => m.kategori === val)
                if (firstMatch) setSelectedId(firstMatch.id)
              }}
              label="Filter divisi anggota"
              size="sm"
            >
              <SegmentedControlItem value="all" label="Semua" />
              <SegmentedControlItem value="frontend" label="Front-End" />
              <SegmentedControlItem value="cloud" label="Cloud" />
              <SegmentedControlItem value="analisis" label="Analisis" />
            </SegmentedControl>
          </div>
        </HStack>

        {/* Interactive Astryx SelectableCard Grid */}
        <AstryxGrid columns={{ minWidth: 320, max: 2 }} gap={4}>
          {filteredMembers.map((member) => {
            const isSelected = member.id === selectedMember.id
            return (
              <SelectableCard
                key={member.id}
                label={`Pilih profil ${member.nama}`}
                isSelected={isSelected}
                onChange={() => setSelectedId(member.id)}
                elevation={isSelected ? "med" : "low"}
                padding={5}
              >
                <VStack gap={4}>
                  <HStack justify="between" align="start" wrap="wrap" gap={3}>
                    <HStack gap={3} align="center">
                      <Avatar
                        src={member.avatarSrc}
                        name={member.nama}
                        size={60}
                        tooltip={false}
                        status={
                          <AvatarStatusDot
                            variant="success"
                            label="Anggota aktif"
                          />
                        }
                      />
                      <VStack gap={1}>
                        <AstryxHeading level={3} weight="semibold">
                          {member.nama}
                        </AstryxHeading>
                        <AstryxText type="supporting" color="secondary">
                          {member.peran}
                        </AstryxText>
                      </VStack>
                    </HStack>

                    <AstryxBadge
                      variant={member.badgeVariant}
                      label={member.divisi}
                    />
                  </HStack>

                  <HStack gap={2} wrap="wrap" align="center">
                    <AstryxText
                      type="code"
                      color="secondary"
                      hasTabularNumbers
                    >
                      NIM {member.nim}
                    </AstryxText>
                    <AstryxText type="supporting" color="secondary">
                      •
                    </AstryxText>
                    <AstryxText type="supporting" color="secondary">
                      {PROJECT_META.className}
                    </AstryxText>
                    <AstryxText type="supporting" color="secondary">
                      •
                    </AstryxText>
                    <AstryxText type="code" color="secondary">
                      {member.id}
                    </AstryxText>
                  </HStack>

                  <AstryxText type="body" color="secondary" textWrap="pretty">
                    {member.ringkasan}
                  </AstryxText>

                  <AstryxDivider variant="subtle" />

                  <VStack gap={2}>
                    <AstryxText type="supporting" weight="semibold">
                      Kontribusi Utama
                    </AstryxText>
                    <VStack gap={1.5}>
                      {member.kontribusi.map((item) => (
                        <HStack key={item} gap={2} align="start">
                          <CheckCircle2Icon
                            className="mt-0.5 size-3.5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          <AstryxText type="supporting" color="secondary">
                            {item}
                          </AstryxText>
                        </HStack>
                      ))}
                    </VStack>
                  </VStack>

                  <HStack gap={1.5} wrap="wrap">
                    {member.skills.map((skill) => (
                      <AstryxToken
                        key={skill}
                        label={skill}
                        color={member.tokenColor}
                        size="sm"
                      />
                    ))}
                  </HStack>
                </VStack>
              </SelectableCard>
            )
          })}
        </AstryxGrid>

        {/* Active Member Spotlight Strip */}
        <AstryxCard variant="muted" elevation="none" padding={5}>
          <HStack justify="between" align="center" wrap="wrap" gap={4}>
            <HStack gap={3} align="center">
              <Avatar
                src={selectedMember.avatarSrc}
                name={selectedMember.nama}
                size="md"
                tooltip={false}
              />
              <VStack gap={0.5}>
                <HStack gap={2} align="center" wrap="wrap">
                  <AstryxText type="label" weight="semibold">
                    Sorotan Anggota: {selectedMember.nama}
                  </AstryxText>
                  <AstryxBadge
                    variant={selectedMember.badgeVariant}
                    label={`NIM ${selectedMember.nim}`}
                  />
                </HStack>
                <AstryxText type="supporting" color="secondary">
                  Fokus utama: {selectedMember.fokus}
                </AstryxText>
              </VStack>
            </HStack>

            <AstryxText type="supporting" color="secondary">
              {PROJECT_META.program} • {PROJECT_META.university}
            </AstryxText>
          </HStack>
        </AstryxCard>
      </VStack>
    </AstryxTheme>
  )

  if (!standalone) {
    return body
  }

  return (
    <div className="min-h-svh bg-background text-foreground flex flex-col">
      <header className="border-b bg-card/85 backdrop-blur-xs sticky top-0 z-10">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2">
            {onBackToAuth && (
              <Button variant="ghost" size="sm" onClick={onBackToAuth}>
                <ArrowLeftIcon data-icon="inline-start" aria-hidden="true" />
                Kembali
              </Button>
            )}
            <Separator orientation="vertical" className="h-5" />
            <span className="text-sm font-semibold">
              {PROJECT_META.appName}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <DataModeBadge mode={dataMode} />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Ubah tema tampilan"
              onClick={() =>
                setTheme(resolvedTheme === "dark" ? "light" : "dark")
              }
            >
              {resolvedTheme === "dark" ? (
                <SunIcon aria-hidden="true" />
              ) : (
                <MoonIcon aria-hidden="true" />
              )}
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {body}
      </main>
    </div>
  )
}
