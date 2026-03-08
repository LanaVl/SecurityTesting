import { test, expect, request } from '@playwright/test';
import dotenv from 'dotenv'
import path from 'path';

dotenv.config();
dotenv.config({ path: path.resolve(__dirname, '../../../', '.env') });

console.log('API_URL:', process.env.API_URL); // Add this line to check the API_URL value

test.describe('Customers App API', () => {
  const salesRepresentative = 'Jonny';
  const currentTimestamp = new Date().toDateString();
  const apiUrl = process.env.API_URL;

  test.describe('POST', () => {
    let postRes: any;

    test.beforeEach(async () => {
      const apiContext = await request.newContext();
      postRes = await apiContext.post(`${apiUrl}`, {
        data: { name: salesRepresentative }
      });
    });

    test('returns a 200 status code', async () => {
      expect(postRes.status()).toBe(200);
    });

    test('returns "name", "timestamp", and "customer" properties on response body', async () => {
      const responseBody = await postRes.json();
      const { name, timestamp, customers } = responseBody;

      expect(name).toBe(salesRepresentative);
      expect(timestamp).toBe(currentTimestamp);
      customers.forEach((customer: any) => {
        expect(customer.id).toBeDefined();
        expect(customer.name).toBeDefined();
        expect(customer.employees).toBeDefined();
        expect(customer.size).toBeDefined();
      });
    });

    test('returns the right size based on the number of employees', async () => {
      const responseBody = await postRes.json();
      const { customers } = responseBody;

      customers.forEach((customer: any) => {
        if (customer.employees <= 100) {
          expect(customer.size).toBe('Small');
        } else if (customer.employees <= 1000) {
          expect(customer.size).toBe('Medium');
        } else {
          expect(customer.size).toBe('Big');
        }
      });
    });

    test('returns customer\'s contact info', async () => {
      const responseBody = await postRes.json();
      const { customers } = responseBody;

      expect(customers[0].contactInfo).toBeDefined();
      expect(customers[1].contactInfo).toBeDefined();
      expect(customers[2].contactInfo).toBeDefined();
      expect(customers[4].contactInfo).toBeDefined();
      expect(customers[5].contactInfo).toBeDefined();
    });

    test('doesn\'t return customer\'s contact info if there\'s none', async () => {
      const responseBody = await postRes.json();
      const { customers } = responseBody;

      expect(customers[3].contactInfo).toBeUndefined();
    });
  });
});