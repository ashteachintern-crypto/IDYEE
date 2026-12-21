import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../lib/prisma';
import { requireAuth } from '../middleware/auth';

export const supportRouter = Router();

const issueSchema = z.object({
  category: z.string().trim().min(2).default('Report an Issue'),
  message: z.string().trim().min(5, 'Please describe the issue'),
  contact: z.string().trim().optional().default(''),
});

supportRouter.get('/faqs', (_req, res) => {
  res.json({
    sections: [
      {
        title: 'Frequently Asked Questions',
        body: 'IDYEE streamlines QR-based gate and event entry for colleges, societies, offices, and libraries.',
      },
      {
        title: 'How IDYEE Works',
        body: 'Admins create gates or events and generate unique QR codes. Visitors scan the QR using IDYEE to record entry and exit instantly.',
      },
      {
        title: 'Email Support',
        body: 'Official support email will be configured before Play Store launch.',
      },
      {
        title: 'Call Support',
        body: 'Official support phone number will be configured before Play Store launch.',
      },
      {
        title: 'Privacy Policy',
        body: 'IDYEE uses camera access solely for scanning gate/event QR codes, location only when pinning an organization address, and stores entry logs securely in PostgreSQL.',
      },
      {
        title: 'Terms and Conditions',
        body: 'By using IDYEE, organizations agree to manage visitor data responsibly and obtain consent where required by applicable law.',
      },
    ],
  });
});

supportRouter.post('/issues', requireAuth, async (req, res) => {
  const data = issueSchema.parse(req.body);
  const auth = req.auth!;

  const issue = await prisma.supportIssue.create({
    data: {
      organizationId: auth.orgId ?? null,
      individualUserId: auth.role === 'INDIVIDUAL' ? auth.sub : null,
      role: auth.role,
      category: data.category,
      message: data.message,
      contact: data.contact,
    },
  });

  res.status(201).json({ issue });
});
