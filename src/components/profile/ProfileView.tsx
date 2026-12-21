"use client";

import { useQuery } from "@tanstack/react-query";
import { UserAvatar } from "@/components/layout/UserAvatar";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { ROLE_LABELS, type Role } from "@/constants/statuses";
import { profileApi } from "@/services/profile";
import { BusinessInfoForm } from "./BusinessInfoForm";
import { PersonalInfoForm } from "./PersonalInfoForm";

export function ProfileView({ role }: { role: Role }) {
  const query = useQuery({ queryKey: ["profile"], queryFn: () => profileApi.get() });

  if (query.isPending) {
    return (
      <div className="max-w-3xl space-y-6">
        <Skeleton className="h-28 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    );
  }
  if (query.isError) return <ErrorState onRetry={() => query.refetch()} />;

  const profile = query.data;
  const memberSince = profile.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : null;

  return (
    <div className="max-w-3xl space-y-6">
      <div className="bg-card flex items-center gap-4 rounded-xl border p-6 shadow-sm">
        <UserAvatar name={profile.name} image={profile.image} className="ring-coral size-16 ring-2" />
        <div className="min-w-0">
          <p className="truncate text-xl font-semibold">{profile.name}</p>
          <p className="text-muted-foreground truncate text-sm">{profile.email}</p>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
            <span className="bg-accent text-accent-foreground rounded-full px-2 py-0.5 font-medium">
              {ROLE_LABELS[role]}
            </span>
            {memberSince && <span className="text-muted-foreground">Member since {memberSince}</span>}
          </p>
        </div>
      </div>

      <PersonalInfoForm profile={profile} />
      {role === "manager" && <BusinessInfoForm profile={profile} />}
    </div>
  );
}