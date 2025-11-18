import Register from '../Register';

export default function RegisterExample() {
  return (
    <Register
      onRegister={(name, email, password) => console.log('Register:', { name, email, password })}
      onSwitchToLogin={() => console.log('Switch to login')}
    />
  );
}
