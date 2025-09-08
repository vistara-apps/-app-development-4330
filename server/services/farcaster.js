import axios from 'axios';
import { ethers } from 'ethers';

const NEYNAR_API_KEY = process.env.NEYNAR_API_KEY;
const NEYNAR_BASE_URL = 'https://api.neynar.com/v2';

// Validate frame message with Neynar
export async function validateFrameMessage(trustedData) {
  try {
    if (!NEYNAR_API_KEY) {
      console.warn('NEYNAR_API_KEY not set, skipping frame validation');
      return true; // Allow in development
    }

    const response = await axios.post(
      `${NEYNAR_BASE_URL}/farcaster/frame/validate`,
      {
        message_bytes_in_hex: trustedData.messageBytes
      },
      {
        headers: {
          'api_key': NEYNAR_API_KEY,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data.valid === true;
  } catch (error) {
    console.error('Frame validation error:', error);
    return false;
  }
}

// Get user information from Farcaster
export async function getFarcasterUser(fid) {
  try {
    if (!NEYNAR_API_KEY) {
      console.warn('NEYNAR_API_KEY not set, returning mock user data');
      return {
        fid,
        username: `user${fid}`,
        display_name: `User ${fid}`,
        verified_addresses: {
          eth_addresses: []
        }
      };
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/user/bulk`,
      {
        params: { fids: fid },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    return response.data.users[0];
  } catch (error) {
    console.error('Farcaster user fetch error:', error);
    return null;
  }
}

// Verify Ethereum signature
export async function verifyFarcasterSignature(message, signature, address) {
  try {
    // Recover the address from the signature
    const recoveredAddress = ethers.utils.verifyMessage(message, signature);
    
    // Compare addresses (case-insensitive)
    return recoveredAddress.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error('Signature verification error:', error);
    return false;
  }
}

// Get user's verified addresses from Farcaster
export async function getUserVerifiedAddresses(fid) {
  try {
    if (!NEYNAR_API_KEY) {
      return [];
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/user/bulk`,
      {
        params: { fids: fid },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    const user = response.data.users[0];
    return user?.verified_addresses?.eth_addresses || [];
  } catch (error) {
    console.error('Verified addresses fetch error:', error);
    return [];
  }
}

// Post a cast to Farcaster
export async function postCast(text, signerUuid) {
  try {
    if (!NEYNAR_API_KEY) {
      console.warn('NEYNAR_API_KEY not set, cannot post cast');
      return null;
    }

    const response = await axios.post(
      `${NEYNAR_BASE_URL}/farcaster/cast`,
      {
        signer_uuid: signerUuid,
        text
      },
      {
        headers: {
          'api_key': NEYNAR_API_KEY,
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Cast posting error:', error);
    return null;
  }
}

// Get cast information
export async function getCast(hash) {
  try {
    if (!NEYNAR_API_KEY) {
      return null;
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/cast`,
      {
        params: { identifier: hash, type: 'hash' },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    return response.data.cast;
  } catch (error) {
    console.error('Cast fetch error:', error);
    return null;
  }
}

// Search for casts
export async function searchCasts(query, limit = 10) {
  try {
    if (!NEYNAR_API_KEY) {
      return [];
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/cast/search`,
      {
        params: { q: query, limit },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    return response.data.result.casts || [];
  } catch (error) {
    console.error('Cast search error:', error);
    return [];
  }
}

// Get trending casts
export async function getTrendingCasts(timeWindow = '24h', limit = 10) {
  try {
    if (!NEYNAR_API_KEY) {
      return [];
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/feed/trending`,
      {
        params: { time_window: timeWindow, limit },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    return response.data.casts || [];
  } catch (error) {
    console.error('Trending casts fetch error:', error);
    return [];
  }
}

// Get channel information
export async function getChannel(channelId) {
  try {
    if (!NEYNAR_API_KEY) {
      return null;
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/channel`,
      {
        params: { id: channelId },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    return response.data.channel;
  } catch (error) {
    console.error('Channel fetch error:', error);
    return null;
  }
}

// Get user's followers
export async function getUserFollowers(fid, limit = 100) {
  try {
    if (!NEYNAR_API_KEY) {
      return [];
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/followers`,
      {
        params: { fid, limit },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    return response.data.result.users || [];
  } catch (error) {
    console.error('Followers fetch error:', error);
    return [];
  }
}

// Get user's following
export async function getUserFollowing(fid, limit = 100) {
  try {
    if (!NEYNAR_API_KEY) {
      return [];
    }

    const response = await axios.get(
      `${NEYNAR_BASE_URL}/farcaster/following`,
      {
        params: { fid, limit },
        headers: {
          'api_key': NEYNAR_API_KEY
        }
      }
    );

    return response.data.result.users || [];
  } catch (error) {
    console.error('Following fetch error:', error);
    return [];
  }
}
