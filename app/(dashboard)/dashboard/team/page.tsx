import {
  TeamManager,
  type PartnerAccessDTO,
  type TeamInviteDTO,
  type TeamMemberDTO,
} from '@/components/menuquo/team-manager';
import { PageHeader } from '@/components/menuquo/page-header';
import { requireWorkspace } from '@/lib/auth/access';
import { computeMenquoFee, computePartnerShare } from '@/lib/auth/roles';
import { getRestaurantTeam } from '@/lib/data/workspace';

export const dynamic = 'force-dynamic';

export const metadata = { title: 'Team & access' };

export default async function TeamPage() {
  const workspace = await requireWorkspace('owner');
  const team = await getRestaurantTeam(workspace.restaurant.id);

  const members: TeamMemberDTO[] = team.members.map((member) => ({
    id: member.id,
    userId: member.userId,
    role: member.role,
    name: member.name ?? '',
    email: member.email ?? '',
    joinedAt: member.joinedAt ? member.joinedAt.toISOString() : null,
    isCurrentUser: member.userId === workspace.user.id,
  }));

  const invitations: TeamInviteDTO[] = team.invitations.map((invite) => ({
    id: invite.id,
    email: invite.email,
    role: invite.role,
    createdAt: invite.createdAt.toISOString(),
    expiresAt: invite.expiresAt.toISOString(),
  }));

  let partner: PartnerAccessDTO = null;
  if (team.partnerRelationship) {
    const { relationship, partner: partnerRow, partnerName, partnerEmail } =
      team.partnerRelationship;
    const price = Number(relationship.customerFacingPrice ?? 0);
    const partnerShare = computePartnerShare({
      customerFacingPrice: price,
      commissionType: relationship.commissionType,
      commissionValue: Number(relationship.commissionValue),
    });
    partner = {
      partnerId: partnerRow.id,
      companyName: partnerRow.companyName ?? partnerName ?? 'Partner',
      partnerName: partnerName ?? '',
      partnerEmail: partnerEmail ?? '',
      status: relationship.status,
      retainsManagementAccess: relationship.retainsManagementAccess,
      customerFacingPrice: price,
      partnerShare,
      menquoFee: computeMenquoFee(price, partnerShare),
    };
  }

  return (
    <div>
      <PageHeader
        eyebrow="Team & access"
        title="Who can manage this restaurant"
        description="Invite managers and staff, control partner access and see everyone connected to your restaurant."
      />
      <TeamManager members={members} invitations={invitations} partner={partner} />
    </div>
  );
}
