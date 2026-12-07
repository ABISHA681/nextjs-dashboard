'use server';

import postgres from 'postgres';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth, signIn } from '@/auth';
import { AuthError } from 'next-auth';

const sql = postgres(process.env.POSTGRES_URL!, {
  ssl: 'require',
});

async function requireAuth() {
  const session = await auth();

  if (!session?.user) {
    throw new Error('Unauthorized');
  }
}

export async function createInvoice(formData: FormData) {
  await requireAuth();

  const customerId = String(formData.get('customerId') ?? '');
  const amount = Number(formData.get('amount'));
  const status = formData.get('status');

  if (
    !customerId ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    (status !== 'pending' && status !== 'paid')
  ) {
    throw new Error('Invalid invoice data.');
  }

  const amountInCents = Math.round(amount * 100);
  const date = new Date().toISOString().split('T')[0];

  await sql`
    INSERT INTO invoices (customer_id, amount, status, date)
    VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
  `;

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/invoices');
  redirect('/dashboard/invoices');
}

export async function updateInvoice(
  id: string,
  formData: FormData
) {
  await requireAuth();

  const customerId = String(formData.get('customerId') ?? '');
  const amount = Number(formData.get('amount'));
  const status = formData.get('status');

  if (
    !customerId ||
    !Number.isFinite(amount) ||
    amount <= 0 ||
    (status !== 'pending' && status !== 'paid')
  ) {
    throw new Error('Invalid invoice data.');
  }

  const amountInCents = Math.round(amount * 100);

  await sql`
    UPDATE invoices
    SET customer_id = ${customerId},
        amount = ${amountInCents},
        status = ${status}
    WHERE id = ${id}
  `;

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/invoices');
  redirect('/dashboard/invoices');
}

export async function deleteInvoice(id: string) {
  await requireAuth();

  await sql`
    DELETE FROM invoices WHERE id = ${id}
  `;

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/invoices');
}

export async function authenticate(
  prevState: string | undefined,
  formData: FormData
) {
  try {
    await signIn('credentials', {
      email: formData.get('email'),
      password: formData.get('password'),
      redirectTo: '/dashboard',
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return 'Invalid email or password.';
    }

    throw error;
  }
}