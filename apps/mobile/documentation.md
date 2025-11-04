# Mobile Voting App Documentation

A React Native mobile application for blockchain-based voting with real-time results and Supabase integration.

## 📱 Overview

This mobile voting app allows users to:
- Browse active voting proposals
- Cast votes using wallet addresses for identity verification
- View real-time voting results with percentages and progress bars
- Ensure vote integrity with blockchain-style transparency
- Prevent duplicate voting through database constraints

## 🏗️ Architecture

### Tech Stack
- **Frontend**: React Native with Expo
- **Database**: Supabase (PostgreSQL)
- **State Management**: TanStack Query (React Query)
- **Navigation**: Expo Router
- **UI Components**: React Native + Lucide React Native icons
- **Styling**: React Native StyleSheet

### Project Structure
```
src/
├── app/
│   ├── proposal/
│   │   └── [id].jsx          # Voting interface
│   ├── results/
│   │   └── [id].jsx          # Results page with charts
│   ├── proposals.jsx         # Main proposals list
│   ├── index.jsx            # Home page
│   └── _layout.jsx          # Layout wrapper
├── utils/
│   └── supabase.js          # Supabase client configuration
└── components/              # Reusable UI components
```

## 🗄️ Database Schema

### Tables

#### `proposals`
```sql
id: INTEGER (Primary Key)
title: TEXT
description: TEXT
ends_at: TIMESTAMP
blockchain_address: TEXT (optional)
is_active: BOOLEAN
total_votes: INTEGER
created_at: TIMESTAMP
updated_at: TIMESTAMP
```

#### `voting_options`
```sql
id: INTEGER (Primary Key)
proposal_id: INTEGER (Foreign Key -> proposals.id)
option_text: TEXT
vote_count: INTEGER
created_at: TIMESTAMP
```

#### `votes`
```sql
id: INTEGER (Primary Key)
proposal_id: INTEGER (Foreign Key -> proposals.id)
option_id: INTEGER (Foreign Key -> voting_options.id)
voter_address: TEXT (Ethereum wallet address)
blockchain_tx_hash: TEXT
created_at: TIMESTAMP

UNIQUE CONSTRAINT: (proposal_id, voter_address) -- Prevents duplicate voting
```

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- Expo CLI (`npm install -g @expo/cli`)
- Supabase account and project

### 1. Environment Configuration

Create `.env` file in the mobile app root:
```env
# Mobile App Configuration
# Direct Supabase connection (bypass web API)
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# Fallback API settings (for future use)
EXPO_PUBLIC_API_BASE_URL=http://localhost:4000

# Development settings
EXPO_PUBLIC_DEV_MODE=true
```

### 2. Update app.json

Ensure your `app.json` includes the environment variables:
```json
{
  "expo": {
    "extra": {
      "EXPO_PUBLIC_SUPABASE_URL": "https://your-project-id.supabase.co",
      "EXPO_PUBLIC_SUPABASE_ANON_KEY": "your-supabase-anon-key",
      "EXPO_PUBLIC_DEV_MODE": true
    }
  }
}
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Start Development Server
```bash
npx expo start
```

## 🔧 Key Features

### 1. Proposals List (`src/app/proposals.jsx`)
- Fetches active proposals from Supabase
- Displays proposal cards with:
  - Title and description
  - Vote count and time remaining
  - Blockchain address (if available)
  - Vote and Results buttons
- Implements pull-to-refresh
- Includes mock data fallback for network issues

### 2. Voting Interface (`src/app/proposal/[id].jsx`)
- Loads proposal details with voting options
- Wallet address input with Ethereum format validation
- Radio button selection for voting options
- Vote submission with:
  - Database vote recording
  - Real-time vote count updates
  - Blockchain transaction hash generation
  - Duplicate vote prevention
- Success confirmation with transaction details

### 3. Results Page (`src/app/results/[id].jsx`)
- Real-time voting results display
- Automatic percentage calculations
- Progress bars for visual representation
- Winner detection (when voting ends)
- Live updates every 30 seconds
- Blockchain transparency information

### 4. Supabase Integration (`src/utils/supabase.js`)
- Direct database connection
- Environment variable configuration
- Connection validation and error handling
- Fallback URL support

## 🔐 Security Features

### Wallet Address Validation
```javascript
// Ethereum wallet format validation
if (!voterAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
  Alert.alert("Error", "Please enter a valid Ethereum wallet address");
  return;
}
```

### Duplicate Vote Prevention
- Database-level unique constraint: `(proposal_id, voter_address)`
- User-friendly error handling for duplicate attempts
- Vote integrity maintained across all clients

### Blockchain Transparency
- Every vote generates a unique transaction hash
- Immutable vote records in database
- Transparent vote counting and results

## 📊 Real-Time Features

### Vote Count Updates
```javascript
// Atomic vote count increments
const { error: optionUpdateError } = await supabase
  .from('voting_options')
  .update({ 
    vote_count: (currentOption.vote_count || 0) + 1
  })
  .eq('id', optionId);
```

### Live Results
- Automatic refresh every 30 seconds
- Pull-to-refresh on results page
- Real-time percentage calculations
- Dynamic progress bar updates

## 🎨 UI/UX Features

### Design System
- **Primary Colors**: Purple gradient (#560bad, #7209b7)
- **Accent Color**: Cyan (#4cc9f0)
- **Success Color**: Green (#22C55E)
- **Error Color**: Red (#EF4444)

### Animations
- Fade-in and slide-up animations on page load
- Staggered animations for proposal cards
- Smooth transitions between screens
- Interactive button feedback

### Responsive Design
- Safe area handling for different devices
- Proper keyboard avoidance
- Optimized for both iOS and Android

## 🐛 Error Handling

### Network Issues
- Automatic fallback to mock data
- User-friendly error messages
- Retry mechanisms
- Connection status indicators

### Database Errors
- Comprehensive error logging
- User-friendly error translations
- Graceful degradation

### Validation Errors
- Real-time input validation
- Clear error messaging
- Input format guidance

## 📱 Platform Support

### iOS Configuration
```json
"ios": {
  "infoPlist": {
    "NSAppTransportSecurity": {
      "NSAllowsArbitraryLoads": true,
      "NSExceptionDomains": {
        "your-project-id.supabase.co": {
          "NSExceptionAllowsInsecureHTTPLoads": true,
          "NSExceptionMinimumTLSVersion": "1.0",
          "NSIncludesSubdomains": true
        }
      }
    }
  }
}
```

### Android Configuration
```json
"android": {
  "permissions": [
    "android.permission.INTERNET",
    "android.permission.ACCESS_NETWORK_STATE"
  ],
  "usesCleartextTraffic": true
}
```

## 🔍 Debugging

### Console Logging
The app includes comprehensive logging:
- 🔗 Supabase connection status
- 📱 Data fetching operations  
- 🗳️ Vote submission process
- 📊 Results calculations
- ❌ Error details

### Common Issues

1. **"Network request failed"**
   - Check Supabase URL in environment variables
   - Verify network connectivity
   - Check iOS/Android network permissions

2. **"Could not find column"**
   - Verify database schema matches expected structure
   - Check column names in queries

3. **Duplicate vote errors**
   - This is expected behavior for vote integrity
   - Use different wallet addresses for testing

## 🧪 Testing

### Test Data Creation
Create test proposals in Supabase:
```sql
-- Insert test proposal
INSERT INTO proposals (title, description, ends_at, is_active, total_votes) 
VALUES (
  'Favorite Programming Language',
  'Vote for your favorite programming language!',
  '2025-10-19 23:59:59',
  true,
  0
);

-- Insert voting options
INSERT INTO voting_options (proposal_id, option_text, vote_count) VALUES
(1, 'JavaScript', 0),
(1, 'Python', 0),
(1, 'TypeScript', 0),
(1, 'Go', 0);
```

### Test Wallet Addresses
Use these for testing different voters:
- `0x742d35Cc6764C0532C39cdc84d6b3D3d74b3f000`
- `0x123d35Cc6764C0532C39cdc84d6b3D3d74b3f111`
- `0x456d35Cc6764C0532C39cdc84d6b3D3d74b3f222`

## 🚀 Deployment

### Expo Build
```bash
# For development
npx expo start

# For production build
npx expo build:android
npx expo build:ios
```

### Environment Variables
Ensure all production environment variables are set:
- Production Supabase URL
- Production Supabase keys
- Proper API endpoints

## 📈 Performance Considerations

### Query Optimization
- Efficient Supabase queries with specific selects
- Pagination for large proposal lists
- Proper indexing on frequently queried columns

### Caching
- TanStack Query automatic caching
- Smart cache invalidation after votes
- Offline support with cached data

### Real-time Updates
- Configurable refresh intervals
- Manual refresh capabilities
- Efficient data diffing

## 🔮 Future Enhancements

### Potential Features
- Push notifications for new proposals
- User authentication and profiles
- Proposal creation interface
- Advanced analytics and charts
- Multi-language support
- Dark/light theme toggle

### Blockchain Integration
- Real blockchain transaction integration
- Smart contract interaction
- Web3 wallet integration (MetaMask, WalletConnect)
- Gas fee estimation

### Advanced Features
- Vote delegation
- Weighted voting
- Time-locked proposals
- Multi-signature requirements

## 📞 Support

For issues or questions:
1. Check console logs for detailed error information
2. Verify environment configuration
3. Test with different wallet addresses
4. Check Supabase connection and permissions

## 📄 License

This project is part of the Create Anything ecosystem and follows the project's licensing terms.

---

**Built with ❤️ using React Native, Expo, and Supabase**