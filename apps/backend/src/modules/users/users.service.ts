import { Injectable } from '@nestjs/common';
import { permissionString, PermissionAction, PermissionSubject } from '@aesparrow/types';
import { UsersRepository, UserWithAccess } from './users.repository';

export interface ResolvedAccess {
  roles: string[];
  permissions: string[];
}

@Injectable()
export class UsersService {
  constructor(private readonly repo: UsersRepository) {}

  findByEmail(email: string): Promise<UserWithAccess | null> {
    return this.repo.findByEmailWithAccess(email);
  }

  setMfaSecret(id: string, secret: string) { return this.repo.setMfaSecret(id, secret); }
  enableMfa(id: string, hashes: string[]) { return this.repo.enableMfa(id, hashes); }
  disableMfa(id: string) { return this.repo.disableMfa(id); }
  consumeRecoveryCode(id: string, hash: string) { return this.repo.consumeRecoveryCode(id, hash); }

    findById(id: string): Promise<UserWithAccess | null> {
    return this.repo.findByIdWithAccess(id);
  }

  async recordLogin(id: string): Promise<void> {
    await this.repo.updateLastLogin(id);
  }

  /** Flattens a user's roles into role names + a de-duplicated permission set. */
  resolveAccess(user: UserWithAccess): ResolvedAccess {
    const roles = user.roles.map((ur) => ur.role.name);
    const permissions = new Set<string>();
    for (const ur of user.roles) {
      for (const rp of ur.role.permissions) {
        permissions.add(
          permissionString(
            rp.permission.action as PermissionAction,
            rp.permission.subject as PermissionSubject,
          ),
        );
      }
    }
    return { roles, permissions: [...permissions] };
  }
}
