import React from "react";

export const metadata = {
  title: "GLYDN Admin Console",
  description: "Management and CRM Core",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="admin-layout-root">
      {children}
    </div>
  );
}
