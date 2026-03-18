import { prisma } from '@/lib/prisma';
import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';
import { TicketSchema } from '@/lib/lib/ai-scan.schema';
import { z } from 'zod';
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    // Parse the incoming form data (expecting a file in the 'image' field)
    const formData = await request.formData();
    const imageFile = formData.get('image') as File | null;

    if (!imageFile) {
      return NextResponse.json(
        { error: 'No image file provided' },
        { status: 400 }
      );
    }

    // Convert the file to a Uint8Array
    const bytes = await imageFile.arrayBuffer();
    const buffer = new Uint8Array(bytes);

    // Generate a unique filename for the image
    const fileName = `${uuidv4()}-${imageFile.name}`;
    // We'll save the image in the public/uploads directory
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    const filePath = join(uploadDir, fileName);

    // Ensure the upload directory exists
    await mkdir(uploadDir, { recursive: true });

    // Write the image file
    await writeFile(filePath, buffer);

    // Convert the image to a base64 data URL for the AI model
    const base64Image = Buffer.from(buffer).toString('base64');
    const imageUrl = `data:${imageFile.type};base64,${base64Image}`;

    // Use the AI SDK to extract ticket information from the image
    const aiResult = await generateText({
      model: openai('gpt-4o'), // You can change the model as needed
      messages: [
        {
          role: 'user',
          content: [
            { 
              type: 'text', 
              text: `Extract the ticket information from this image and return it as a JSON object that strictly adheres to the following JSON schema: 
                {
                  "vendor": "string (optional)",
                  "date": "string in ISO format (optional)", 
                  "items": [
                    {
                      "description": "string",
                      "quantity": "positive integer",
                      "unitPrice": "non-negative number"
                    }
                  ],
                  "totalAmount": "non-negative number (optional)"
                }
                
                If the ticket has a totalAmount, include it. If not, we will calculate it from the items.
                Return only the JSON object, no additional text.`
            },
            { type: 'image', image: imageUrl },
          ],
        },
      ],
    });

    // The aiResult should contain the text response from the model.
    // We expect it to be a JSON string.
    let ticketData: z.infer<typeof TicketSchema>;
    let rawText = aiResult.text;
    
    try {
      // Extract the JSON from the response. We assume the response is a JSON string.
      // We might need to clean up the response if the model adds extra text.
      const jsonMatch = rawText.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON object found in the AI response');
      }
      const jsonStr = jsonMatch[0];
      ticketData = TicketSchema.parse(JSON.parse(jsonStr));
    } catch (parseError) {
      console.error('Failed to parse AI response as ticket:', parseError);
      console.error('AI response text:', rawText);
      // If parsing fails, we save the raw text and mark the scan as failed.
      await prisma.aiScanLog.create({
        data: {
          imageUrl: `/uploads/${fileName}`,
          extractedJson: rawText, // Save the raw text as a string in the extractedJson field
          status: 'FAILED',
        }
      });

      return NextResponse.json(
        { error: 'Failed to parse ticket information from the AI response' },
        { status: 422 }
      );
    }

    // Calculate totalAmount if not provided
    const totalAmount = ticketData.totalAmount ?? 
      ticketData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0);

    // Create a new AiScanLog entry with the extracted data
    const scanLog = await prisma.aiScanLog.create({
      data: {
        imageUrl: `/uploads/${fileName}`,
        extractedJson: rawText, // Save the raw text as a string in the extractedJson field
        validatedData: {
          ...ticketData,
          totalAmount: totalAmount // Ensure totalAmount is set
        }, // Save the parsed ticket (with calculated totalAmount if needed) as a Json object
        status: 'COMPLETED',
      }
    });

    // Return the scan log ID and the ticket data to the client
    return NextResponse.json({
      success: true,
      scanLogId: scanLog.id,
      ticket: {
        ...ticketData,
        totalAmount: totalAmount
      },
    });
  } catch (error) {
    console.error('Error in AI scan route:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}