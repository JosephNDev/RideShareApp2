import Navbar from '../Navbar';

export default function NavbarExample() {
  return (
    <Navbar
      user={{
        name: "Sarah Johnson",
        email: "sarah@example.com"
      }}
      onLogout={() => console.log('Logout triggered')}
    />
  );
}
