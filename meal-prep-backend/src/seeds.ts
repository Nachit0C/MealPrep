import { DataSource } from 'typeorm';
import { Role } from './modules/auth/entities/role.entity';
import { RoleNames } from './modules/auth/roles.enum';

export async function seedRoles(dataSource: DataSource): Promise<void> {
  const roleRepository = dataSource.getRepository(Role);

  for (const [id, name] of Object.entries(RoleNames)) {
    const exists = await roleRepository.findOneBy({ id: Number(id) });
    if (!exists) {
      await roleRepository.save({ id: Number(id), name });
    }
  }
}