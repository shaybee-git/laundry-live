import type { RegistrationDraft } from '../draft';
import { formatCnic, toApplication, validateStep } from './validate';

const photo = (id: string) => ({
  uri: `file:///${id}.jpg`,
  uploadId: `01JUPLOAD${id.padEnd(17, '0')}`,
});

const complete: RegistrationDraft = {
  step: 3,
  name: 'Hamid Raza',
  phone: '312 445 7788',
  email: 'hamid.raza@example.com',
  password: 'Ride2026',
  zone: 'Gulberg',
  accountCreated: true,
  selfie: photo('SELFIE'),
  cnic: '35202 1234567 1',
  cnicFront: photo('FRONT'),
  cnicBack: photo('BACK'),
  bike: 'LEB 1234',
  licence: null,
  payoutKind: 'jazzcash',
  account: '0301 7740112',
  agree: true,
};

describe('rider registration validation', () => {
  it('formats a 13-digit CNIC and rejects anything else', () => {
    expect(formatCnic('3520212345671')).toBe('35202-1234567-1');
    expect(formatCnic('35202-1234567-1')).toBe('35202-1234567-1');
    expect(formatCnic('35202-123456-1')).toBeNull();
    expect(formatCnic('35202-1234567-12')).toBeNull();
    expect(formatCnic('ABCDE-1234567-1')).toBeNull();
  });

  it('needs a name, and a mobile, email and strong password for a new account, on step 1', () => {
    expect(validateStep(0, { ...complete, name: 'Al' })).toBe('name');
    expect(validateStep(0, { ...complete, phone: '12345' }, true)).toBe('phone');
    expect(validateStep(0, { ...complete, email: 'hamid@' }, true)).toBe('email');
    expect(validateStep(0, { ...complete, password: 'password' }, true)).toBe('password');
    expect(validateStep(0, complete, true)).toBeNull();
    // A rider who already has an account only adds their name and zone.
    expect(validateStep(0, { ...complete, phone: '', email: '', password: '' })).toBeNull();
  });

  it('needs the live selfie on step 2', () => {
    expect(validateStep(1, { ...complete, selfie: null })).toBe('selfie');
    expect(validateStep(1, complete)).toBeNull();
  });

  it('needs a valid CNIC number and both CNIC photos on step 3', () => {
    expect(validateStep(2, { ...complete, cnic: '1234' })).toBe('cnic');
    expect(validateStep(2, { ...complete, cnicFront: null })).toBe('cnicPhotos');
    expect(validateStep(2, { ...complete, cnicBack: null })).toBe('cnicPhotos');
    expect(validateStep(2, complete)).toBeNull();
  });

  it('needs the bike, a payout account and the terms on step 4', () => {
    expect(validateStep(3, { ...complete, bike: '' })).toBe('bike');
    expect(validateStep(3, { ...complete, account: '0301' })).toBe('account');
    expect(
      validateStep(3, {
        ...complete,
        payoutKind: 'bank',
        account: 'PK36 SCBL 0000 0011 2345 6702',
      }),
    ).toBeNull();
    expect(validateStep(3, { ...complete, agree: false })).toBe('terms');
  });

  it('builds the application only when every step is valid', () => {
    expect(toApplication({ ...complete, cnicBack: null })).toBeNull();
    expect(toApplication(complete)).toEqual(
      expect.objectContaining({
        fullName: 'Hamid Raza',
        cnicNumber: '35202-1234567-1',
        payout: { kind: 'jazzcash', account: '03017740112' },
        termsAccepted: true,
      }),
    );
  });
});
