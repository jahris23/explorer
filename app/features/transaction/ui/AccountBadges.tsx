import type { ParsedMessage, ParsedMessageAccount, PublicKey } from '@solana/web3.js';

type Props = {
    account: ParsedMessageAccount;
    index: number;
    pubkey: PublicKey;
    message: ParsedMessage;
};

export function AccountBadges({ account, index, pubkey, message }: Props) {
    const roles = [
        index === 0 && 'Fee Payer',
        account.signer && 'Signer',
        account.writable && 'Writable',
        message.instructions.some(ix => ix.programId.equals(pubkey)) && 'Program',
        account.source === 'lookupTable' && 'Address Table Lookup',
    ];
    return roles.map(
        role =>
            role && (
                <span
                    key={role}
                    className="text-xs leading-5 text-muted first:before:hidden sm:before:mr-1.5 sm:before:content-['·']"
                >
                    {role}
                </span>
            ),
    );
}
