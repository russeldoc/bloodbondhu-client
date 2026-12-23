"use client";

import Link from "next/link";
import { useState } from "react";

import { useAuth } from "@/components/auth-provider";
import { Pager } from "@/components/pager";
import { SelectField } from "@/components/select-field";
import { Button } from "@/components/ui/button";
import { useApi } from "@/hooks/use-api";
import { api } from "@/lib/api";
import type { Pagination } from "@/lib/requests";
import type { User } from "@/lib/types";

export function UserManagement() {
  const { user: me } = useAuth();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState("");
  const [actionError, setActionError] = useState("");
  const { data, error, loading, reload } = useApi<{ users: User[]; pagination: Pagination }>(
    `/users?page=${page}&limit=10${status && `&status=${status}`}`,
    true,
  );

  async function change(target: User, action: string, body: object, question?: string) {
    if (question && !window.confirm(question)) return;

    setBusyId(target.id);
    setActionError("");
    try {
      await api(`/users/${target.id}/${action}`, { method: "PATCH", auth: true, body });
      reload();
    } catch (caught) {
      setActionError((caught as Error).message);
    } finally {
      setBusyId("");
    }
  }

  return (
    <>
      <h1 className="text-2xl font-bold">User management</h1>
      <div className="my-4 max-w-xs">
        <SelectField
          id="status"
          label="Status"
          placeholder="All users"
          options={["active", "blocked"]}
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(1);
          }}
        />
      </div>

      {loading && !data && <p className="text-muted-foreground">Loading...</p>}
      {(error || actionError) && <p role="alert" className="mb-4 text-destructive">{error ?? actionError}</p>}

      {data && (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="bg-muted">
              <tr>
                {["User", "Email", "Role", "Status", "Can request", "Actions"].map((heading) => (
                  <th key={heading} className="p-3 font-semibold">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.users.map((user) => {
                const self = user.id === me?.id;
                const busy = busyId === user.id;

                return (
                  <tr key={user.id} className="border-t align-top">
                    <td className="p-3">
                      <span className="flex items-center gap-2">
                        {user.avatar && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={user.avatar} alt="" className="size-8 rounded-full object-cover" />
                        )}
                        {user.name}
                      </span>
                    </td>
                    <td className="p-3 break-all">{user.email}</td>
                    <td className="p-3">{user.role}</td>
                    <td className="p-3">{user.status}</td>
                    <td className="p-3">{user.canCreateDonationRequests ? "Yes" : "No"}</td>
                    <td className="p-3">
                      {self ? (
                        "You"
                      ) : (
                        <div className="flex flex-wrap items-center gap-2">
                          <Link href={`/dashboard/users/${user.id}/donations`} className="text-primary underline">
                            Donations
                          </Link>
                          <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() =>
                              change(
                                user,
                                "status",
                                { status: user.status === "active" ? "blocked" : "active" },
                                user.status === "active" ? `Block ${user.name}?` : undefined,
                              )
                            }
                          >
                            {user.status === "active" ? "Block" : "Unblock"}
                          </Button>
                          {user.role === "donor" && (
                            <Button
                              variant="outline"
                              disabled={busy}
                              onClick={() => change(user, "role", { role: "volunteer" }, `Make ${user.name} a volunteer?`)}
                            >
                              Make volunteer
                            </Button>
                          )}
                          {user.role !== "admin" && (
                            <Button
                              variant="outline"
                              disabled={busy}
                              onClick={() => change(user, "role", { role: "admin" }, `Make ${user.name} an admin? Admins can manage everything.`)}
                            >
                              Make admin
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            disabled={busy}
                            onClick={() =>
                              change(user, "request-permission", {
                                canCreateDonationRequests: !user.canCreateDonationRequests,
                              })
                            }
                          >
                            {user.canCreateDonationRequests ? "Stop requests" : "Allow requests"}
                          </Button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pager pagination={data?.pagination} onChange={setPage} />
    </>
  );
}
