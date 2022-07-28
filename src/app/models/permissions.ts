export interface Permissions {
    type?: string;
    clients: (ClientsEntity)[];
  }
  export interface ClientsEntity {
    clientId: string;
    clientDisplayName?: string;
    accounts: (AccountsEntity)[];
  }
  export interface AccountsEntity {
    accountId: string;
    accountDisplayName?: string;
    roles: RolesEntity | {};
    packageCode?: string;
    components?: (ComponentsEntity)[] | null;
  }
  export interface ComponentsEntity {
    componentId: string;
    roles: RolesEntity;
    componentClientId?: null;
    componentAccountId?: null;
  }
  export interface RolesEntity {
    [role: string]: true
  }
