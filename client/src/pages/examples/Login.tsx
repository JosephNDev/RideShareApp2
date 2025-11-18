import Login from '../Login';

export default function LoginExample() {
  return (
    <Login
      onLogin={(email, password) => console.log('Login:', { email, password })}
      onSwitchToRegister={() => console.log('Switch to register')}
    />
  );
}
