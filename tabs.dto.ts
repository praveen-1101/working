export interface Tabs
{
    columns:string[];
    filters: Record<string, any>;
}

export interface Entitlement
{
    userId?: string;
    clientId: string;
    tabs: Record<string, Tabs>;
}