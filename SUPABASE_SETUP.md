# Supabase Setup Guide - Fix Email Rate Limit Issue

## Problem
When creating multiple accounts, you may encounter "Email rate limit exceeded" errors. This happens because Supabase sends verification emails for each signup.

## Solution: Disable Email Confirmation (Recommended for Development)

### Steps to Disable Email Confirmation:

1. **Go to Supabase Dashboard**
   - Navigate to: https://app.supabase.com
   - Select your project

2. **Open Authentication Settings**
   - Go to: **Authentication** → **Settings** (in the left sidebar)
   - Scroll down to **"Email Auth"** section

3. **Disable Email Confirmation**
   - Find **"Enable email confirmations"** toggle
   - **Turn it OFF** (disable it)
   - This will allow users to sign up without email verification

4. **Save Changes**
   - Click **"Save"** at the bottom

### Alternative: Increase Rate Limits

If you want to keep email confirmation enabled:

1. **Upgrade Supabase Plan**
   - Free tier has rate limits
   - Paid plans have higher limits

2. **Use Custom SMTP**
   - Configure your own email service
   - Go to: **Authentication** → **Settings** → **SMTP Settings**
   - This bypasses Supabase email rate limits

### For Production:

- Keep email confirmation **ENABLED** for security
- Use custom SMTP for better deliverability
- Monitor rate limits in Supabase dashboard

## Current Implementation

The app now:
- ✅ Handles rate limit errors gracefully
- ✅ Shows user-friendly error messages
- ✅ Detects if email confirmation is needed
- ✅ Works with or without email confirmation enabled

## Testing

After disabling email confirmation:
1. Users can sign up immediately
2. No verification email is sent
3. Users can login right after signup
4. No rate limit issues during development
