import { UserProfile } from '@clerk/clerk-react'

export default function HelpPage() {
  return(
    <div className="flex justify-center mt-6">
        <UserProfile path="/settings" routing="path" />
    </div>
  );
}
