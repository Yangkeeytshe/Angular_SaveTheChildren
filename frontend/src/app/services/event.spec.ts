import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { EventService, Event } from './event.service';

describe('EventService', () => {
  let service: EventService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [EventService]
    });

    service = TestBed.inject(EventService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should fetch events', () => {
    const dummyEvents: Event[] = [
      {
        id: 1,
        name: 'Event 1',
        location: 'Location 1',
        date: '2025-10-10',
        time: '10:00 AM',
        description: 'Description 1',
        image: 'image1.jpg',
        status: 'active',
        category: 'Category 1',
        ticket_price: 50
      },
      {
        id: 2,
        name: 'Event 2',
        location: 'Location 2',
        date: '2025-11-10',
        time: '2:00 PM',
        description: 'Description 2',
        image: 'image2.jpg',
        status: 'inactive',
        category: 'Category 2',
        ticket_price: 30
      }
    ];

    service.getAllEvents().subscribe(events => {
      expect(events.length).toBe(2);
      expect(events).toEqual(dummyEvents);
    });

    const req = httpMock.expectOne(service['apiUrl']);
    expect(req.request.method).toBe('GET');
    req.flush(dummyEvents);
  });
});
