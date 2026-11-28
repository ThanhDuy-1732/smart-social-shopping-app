import { ReportForm } from "@/components/report-form";
import Link from "next/link";
import { notFound } from "next/navigation";
import { optionalActor } from "@/server/optional-actor";
import { getPublicProfile, listFeed } from "@/modules/social/queries";
import { CommunityPostCard } from "@/components/community-post-card";
import { ActionForm } from "@/components/action-form";
import { socialAction } from "../../feed/actions";
export const dynamic = "force-dynamic";
export default async function Profile({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await optionalActor(),
    id = (await params).id,
    profile = await getPublicProfile(actor, id);
  if (!profile) notFound();
  const posts = await listFeed(actor, { authorId: id });
  return (
    <>
      <section className="panel section">
        <div className="row">
          <div className="avatar large">
            {profile.avatarId ? (
              <img src={`/media/${profile.avatarId}`} alt="" />
            ) : (
              profile.name.slice(0, 1)
            )}
          </div>
          <div>
            <h1>{profile.name}</h1>
            <p className="muted">
              {profile.followers} người theo dõi · Đang theo dõi{" "}
              {profile.following}
            </p>
          </div>
        </div>
        <p className="post-text">{profile.bio || "Chưa có phần giới thiệu."}</p>
        {actor && actor.userId !== id && (
          <div className="row">
            <ActionForm
              action={socialAction}
              submitLabel={profile.isFollowing ? "Bỏ theo dõi" : "Theo dõi"}
            >
              <input type="hidden" name="type" value="follow" />
              <input type="hidden" name="targetId" value={id} />
              <input
                type="hidden"
                name="enabled"
                value={String(!profile.isFollowing)}
              />
            </ActionForm>
            <Link className="button secondary" href={`/messages?peer=${id}`}>
              Nhắn tin
            </Link>
            <details>
              <summary>Chặn tài khoản</summary>
              <ActionForm action={socialAction} submitLabel="Chặn người dùng">
                <input type="hidden" name="type" value="block" />
                <input type="hidden" name="targetId" value={id} />
                <input type="hidden" name="enabled" value="true" />
              </ActionForm>
            </details>
          </div>
        )}
        {actor?.userId === id && (
          <Link className="button secondary" href="/settings">
            Chỉnh sửa hồ sơ
          </Link>
        )}
        {actor && actor.userId !== id && (
          <ReportForm kind="user" targetId={id} />
        )}
      </section>
      <section style={{ maxWidth: 800 }}>
        <div className="d-cards">
          {posts.items.map((post) => (
            <CommunityPostCard
              key={post.id}
              post={post}
              signedIn={Boolean(actor)}
            />
          ))}
        </div>
        {!posts.items.length && (
          <p className="muted">Chưa có bài chia sẻ công khai.</p>
        )}
      </section>
    </>
  );
}
