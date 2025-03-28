import React, { ReactNode } from "react";

export interface PageTitleProps {
  title: string;
  description?: string;
  icon?: ReactNode;
}

export function PageTitle({ title, description, icon }: PageTitleProps) {
  return (
    <div className="mb-6">
      <div className="flex items-center gap-3 mb-2">
        {icon && <div className="text-primary">{icon}</div>}
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      </div>
      {description && (
        <p className="text-muted-foreground mt-1">{description}</p>
      )}
    </div>
  );
}