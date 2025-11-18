import { useState } from 'react';
import RoleSwitcher from '../RoleSwitcher';

export default function RoleSwitcherExample() {
  const [role, setRole] = useState<'RIDER' | 'DRIVER'>('RIDER');

  return (
    <div className="p-4">
      <RoleSwitcher currentRole={role} onRoleChange={setRole} />
      <p className="mt-4 text-center text-sm text-muted-foreground">
        Current role: {role}
      </p>
    </div>
  );
}
